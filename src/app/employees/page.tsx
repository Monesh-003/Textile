import React from "react";
import { PortalLayout } from "@/components/PortalLayout";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/utils";
import { Users, CalendarCheck } from "lucide-react";

export default async function EmployeesPage() {
  const employees = await prisma.employee.findMany({
    include: {
      attendance: { orderBy: { date: "desc" }, take: 1 },
      salaries: { orderBy: { month: "desc" }, take: 1 },
      leaves: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { empCode: "asc" },
  });

  const totalPayroll = employees.reduce(
    (sum, e) => sum + (e.salaries[0]?.netSalary ?? e.baseSalary),
    0
  );

  return (
    <PortalLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#C2593F]">
              People &amp; Payroll
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-[#0F172A]">
              Employee Directory, Attendance &amp; Salary Sheet
            </h1>
          </div>
          <div className="rounded-xl border border-[#E7E2DA] bg-white px-4 py-2.5 text-right shadow-xs">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Dec 2026 Net Payroll
            </p>
            <p className="font-mono text-lg font-extrabold text-[#0F172A]">
              {formatINR(totalPayroll)}
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#E7E2DA] bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E7E2DA] bg-[#FAF8F5] text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Emp ID</th>
                  <th className="px-5 py-3.5 font-semibold">Name &amp; Role</th>
                  <th className="px-5 py-3.5 font-semibold">Department</th>
                  <th className="px-5 py-3.5 font-semibold">Today</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Base</th>
                  <th className="px-5 py-3.5 text-right font-semibold">OT Pay</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Net Salary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E2DA]/60">
                {employees.map((emp) => {
                  const att = emp.attendance[0];
                  const sal = emp.salaries[0];
                  return (
                    <tr key={emp.id} className="hover:bg-[#FAF8F5]">
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#0F172A]">
                        {emp.empCode}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-xs font-bold text-slate-900">
                          {emp.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {emp.designation}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#0F172A]/5 px-2 py-0.5 text-[11px] font-semibold text-[#0F172A]">
                          <Users className="h-3 w-3 text-[#C2593F]" />
                          {emp.department}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            att?.status === "PRESENT"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          <CalendarCheck className="h-3 w-3" />
                          {att?.status ?? "PRESENT"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-slate-600">
                        {formatINR(emp.baseSalary)}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-emerald-700">
                        +{formatINR(sal?.overtimePay ?? 0)}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs font-bold text-[#0F172A]">
                        {formatINR(sal?.netSalary ?? emp.baseSalary)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
