import { useState, type ReactNode } from "react";

import {
  FINANCIAL_YEARS,
  WorkspaceYearsContext,
  assessmentYearOf,
  financialYearOf,
  type WorkspaceYears,
} from "@/lib/workspace-years";

/**
 * Single source of truth for the workspace period selectors.
 * The financial year drives the assessment year; picking either updates both.
 */
export function WorkspaceYearsProvider({ children }: { children: ReactNode }) {
  const [financialYear, setFinancialYearState] = useState(FINANCIAL_YEARS[0]!);

  const value: WorkspaceYears = {
    financialYear,
    assessmentYear: assessmentYearOf(financialYear),
    setFinancialYear: setFinancialYearState,
    setAssessmentYear: (year) => setFinancialYearState(financialYearOf(year)),
  };

  return <WorkspaceYearsContext.Provider value={value}>{children}</WorkspaceYearsContext.Provider>;
}
