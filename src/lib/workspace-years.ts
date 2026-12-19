import { createContext, useContext } from "react";

/** Recent financial years offered in the workspace selectors. */
export const FINANCIAL_YEARS = ["2025–26", "2024–25", "2023–24", "2022–23", "2021–22"];

/** FY 2025–26 is assessed as AY 2026–27 (assessment year starts one year later). */
export function assessmentYearOf(financialYear: string): string {
  const start = Number.parseInt(financialYear.slice(0, 4), 10);
  if (Number.isNaN(start)) return financialYear;
  return `${start + 1}–${String(start + 2).slice(2)}`;
}

export function financialYearOf(assessmentYear: string): string {
  const start = Number.parseInt(assessmentYear.slice(0, 4), 10);
  if (Number.isNaN(start)) return FINANCIAL_YEARS[0]!;
  return `${start - 1}–${String(start).slice(2)}`;
}

export const ASSESSMENT_YEARS = FINANCIAL_YEARS.map(assessmentYearOf);

export type WorkspaceYears = {
  financialYear: string;
  assessmentYear: string;
  setFinancialYear: (year: string) => void;
  setAssessmentYear: (year: string) => void;
};

export const WorkspaceYearsContext = createContext<WorkspaceYears | null>(null);

export function useWorkspaceYears(): WorkspaceYears {
  const context = useContext(WorkspaceYearsContext);
  if (!context) {
    throw new Error("useWorkspaceYears must be used within a WorkspaceYearsProvider");
  }
  return context;
}
