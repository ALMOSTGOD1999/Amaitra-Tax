import { createServerFn } from "@tanstack/react-start";

import { requireAdminSession } from "@/lib/auth";
import {
  createEmployee,
  deleteEmployee,
  listEmployees,
  resetEmployeePassword,
  setEmployeeActive,
  type EmployeeSummary,
} from "@/lib/employee-store";

type CreateEmployeeInput = {
  id: string;
  name: string;
  password: string;
};

type ResetPasswordInput = {
  id: string;
  password: string;
};

type SetActiveInput = {
  id: string;
  active: boolean;
};

type DeleteEmployeeInput = {
  id: string;
};

function requiredString(value: unknown, field: string): string {
  if (typeof value !== "string") {
    throw new Error(`${field} is required.`);
  }
  return value;
}

export const listEmployeesFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<EmployeeSummary[]> => {
    await requireAdminSession();
    return listEmployees();
  },
);

export const createEmployeeFn = createServerFn({ method: "POST" })
  .validator((input: unknown): CreateEmployeeInput => {
    const data = (input ?? {}) as Partial<CreateEmployeeInput>;
    return {
      id: requiredString(data.id, "Employee ID"),
      name: requiredString(data.name, "Employee name"),
      password: requiredString(data.password, "Password"),
    };
  })
  .handler(async ({ data }): Promise<EmployeeSummary> => {
    await requireAdminSession();
    return createEmployee(data);
  });

export const resetEmployeePasswordFn = createServerFn({ method: "POST" })
  .validator((input: unknown): ResetPasswordInput => {
    const data = (input ?? {}) as Partial<ResetPasswordInput>;
    return {
      id: requiredString(data.id, "Employee ID"),
      password: requiredString(data.password, "Password"),
    };
  })
  .handler(async ({ data }): Promise<EmployeeSummary> => {
    await requireAdminSession();
    return resetEmployeePassword(data.id, data.password);
  });

export const setEmployeeActiveFn = createServerFn({ method: "POST" })
  .validator((input: unknown): SetActiveInput => {
    const data = (input ?? {}) as Partial<SetActiveInput>;
    if (typeof data.active !== "boolean") {
      throw new Error("Active state is required.");
    }
    return {
      id: requiredString(data.id, "Employee ID"),
      active: data.active,
    };
  })
  .handler(async ({ data }): Promise<EmployeeSummary> => {
    await requireAdminSession();
    return setEmployeeActive(data.id, data.active);
  });

export const deleteEmployeeFn = createServerFn({ method: "POST" })
  .validator((input: unknown): DeleteEmployeeInput => {
    const data = (input ?? {}) as Partial<DeleteEmployeeInput>;
    return { id: requiredString(data.id, "Employee ID") };
  })
  .handler(async ({ data }): Promise<{ id: string }> => {
    await requireAdminSession();
    return deleteEmployee(data.id);
  });
