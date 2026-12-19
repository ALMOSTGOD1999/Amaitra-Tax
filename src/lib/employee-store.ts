export type EmployeeSummary = {
  id: string;
  name: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

type StoredEmployee = EmployeeSummary & {
  passwordHash: string;
  salt: string;
};

type StoreFile = {
  employees: StoredEmployee[];
};

type PasswordRecord = {
  passwordHash: string;
  salt: string;
};

const MIN_ID_LENGTH = 2;
const MIN_PASSWORD_LENGTH = 6;

function toSummary(employee: StoredEmployee): EmployeeSummary {
  return {
    id: employee.id,
    name: employee.name,
    active: employee.active,
    createdAt: employee.createdAt,
    updatedAt: employee.updatedAt,
  };
}

function normalizeId(id: string): string {
  return id.trim();
}

function validateId(id: string): string {
  const normalized = normalizeId(id);
  if (normalized.length < MIN_ID_LENGTH) {
    throw new Error(`Employee ID must be at least ${MIN_ID_LENGTH} characters.`);
  }
  return normalized;
}

function validateName(name: string): string {
  const normalized = name.trim();
  if (!normalized) {
    throw new Error("Employee name is required.");
  }
  return normalized;
}

function validatePassword(password: string): void {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }
}

function findEmployee(store: StoreFile, id: string): StoredEmployee | undefined {
  const needle = normalizeId(id).toLowerCase();
  return store.employees.find((employee) => employee.id.toLowerCase() === needle);
}

async function hashPassword(password: string): Promise<PasswordRecord> {
  const { randomBytes, scryptSync } = await import("node:crypto");
  const salt = randomBytes(16).toString("hex");
  const passwordHash = scryptSync(password, salt, 64).toString("hex");
  return { passwordHash, salt };
}

async function verifyPassword(
  password: string,
  salt: string,
  passwordHash: string,
): Promise<boolean> {
  const { scryptSync, timingSafeEqual } = await import("node:crypto");
  const expected = Buffer.from(passwordHash, "hex");
  const actual = scryptSync(password, salt, 64);
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

async function storeFilePath(): Promise<string> {
  const path = await import("node:path");
  return path.join(process.cwd(), ".data", "employees.json");
}

async function readStore(): Promise<StoreFile> {
  const { readFile } = await import("node:fs/promises");
  const file = await storeFilePath();
  try {
    const raw = await readFile(file, "utf8");
    const parsed = JSON.parse(raw) as Partial<StoreFile>;
    return { employees: Array.isArray(parsed.employees) ? parsed.employees : [] };
  } catch (error) {
    if ((error as { code?: string }).code === "ENOENT") {
      return { employees: [] };
    }
    throw error;
  }
}

async function writeStore(store: StoreFile): Promise<void> {
  const { mkdir, rename, writeFile } = await import("node:fs/promises");
  const path = await import("node:path");
  const file = await storeFilePath();
  const dir = path.dirname(file);
  const temp = path.join(
    dir,
    `employees.${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2)}.tmp`,
  );
  await mkdir(dir, { recursive: true });
  await writeFile(temp, JSON.stringify(store, null, 2), "utf8");
  await rename(temp, file);
}

export async function listEmployees(): Promise<EmployeeSummary[]> {
  const store = await readStore();
  return store.employees.map(toSummary);
}

export async function createEmployee(input: {
  id: string;
  name: string;
  password: string;
}): Promise<EmployeeSummary> {
  const id = validateId(input.id);
  const name = validateName(input.name);
  validatePassword(input.password);

  const store = await readStore();
  if (findEmployee(store, id)) {
    throw new Error("Employee ID already exists.");
  }

  const passwordRecord = await hashPassword(input.password);
  const now = new Date().toISOString();
  const employee: StoredEmployee = {
    id,
    name,
    ...passwordRecord,
    active: true,
    createdAt: now,
    updatedAt: now,
  };
  store.employees.push(employee);
  await writeStore(store);
  return toSummary(employee);
}

export async function resetEmployeePassword(
  id: string,
  password: string,
): Promise<EmployeeSummary> {
  validatePassword(password);
  const store = await readStore();
  const employee = findEmployee(store, id);
  if (!employee) {
    throw new Error("Employee not found.");
  }

  const passwordRecord = await hashPassword(password);
  employee.passwordHash = passwordRecord.passwordHash;
  employee.salt = passwordRecord.salt;
  employee.updatedAt = new Date().toISOString();
  await writeStore(store);
  return toSummary(employee);
}

export async function setEmployeeActive(id: string, active: boolean): Promise<EmployeeSummary> {
  const store = await readStore();
  const employee = findEmployee(store, id);
  if (!employee) {
    throw new Error("Employee not found.");
  }

  employee.active = active;
  employee.updatedAt = new Date().toISOString();
  await writeStore(store);
  return toSummary(employee);
}

export async function deleteEmployee(id: string): Promise<{ id: string }> {
  const store = await readStore();
  const index = store.employees.findIndex(
    (employee) => employee.id.toLowerCase() === normalizeId(id).toLowerCase(),
  );
  if (index === -1) {
    throw new Error("Employee not found.");
  }

  const [removed] = store.employees.splice(index, 1);
  await writeStore(store);
  return { id: removed?.id ?? normalizeId(id) };
}

export async function verifyEmployee(
  id: string,
  password: string,
): Promise<{ id: string; name: string } | null> {
  const store = await readStore();
  const employee = findEmployee(store, id);
  if (!employee || !employee.active) return null;
  if (!(await verifyPassword(password, employee.salt, employee.passwordHash))) return null;
  return { id: employee.id, name: employee.name };
}
