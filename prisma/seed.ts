import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Shri Palani Murugan Garments ERP database...");

  // Clear existing data in dependency order
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.salary.deleteMany();
  await prisma.leave.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.invoiceItem.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.damagedItem.deleteMany();
  await prisma.finishedStock.deleteMany();
  await prisma.stockLedger.deleteMany();
  await prisma.productionStage.deleteMany();
  await prisma.productionJob.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.purchaseItem.deleteMany();
  await prisma.purchaseOrder.deleteMany();
  await prisma.bomItem.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.material.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();

  // 1. Roles
  const roleData = [
    {
      name: "ADMIN",
      label: "Admin / Owner",
      permissions: JSON.stringify(["/dashboard", "/orders", "/production", "/inventory", "/masters", "/employees", "/billing", "/reports"]),
    },
    {
      name: "MANAGER",
      label: "Manager",
      permissions: JSON.stringify(["/dashboard", "/orders", "/production", "/inventory", "/masters"]),
    },
    {
      name: "CUTTING_HEAD",
      label: "Cutting Section Head",
      permissions: JSON.stringify(["/dashboard", "/production"]),
    },
    {
      name: "STITCHING_HEAD",
      label: "Stitching Section Head",
      permissions: JSON.stringify(["/dashboard", "/production"]),
    },
    {
      name: "IRONING_HEAD",
      label: "Ironing Section Head",
      permissions: JSON.stringify(["/dashboard", "/production"]),
    },
    {
      name: "QC_HEAD",
      label: "QC Section Head",
      permissions: JSON.stringify(["/dashboard", "/production"]),
    },
    {
      name: "PACKING_HEAD",
      label: "Packing Section Head",
      permissions: JSON.stringify(["/dashboard", "/production"]),
    },
    {
      name: "ACCOUNTS",
      label: "Accounts",
      permissions: JSON.stringify(["/dashboard", "/billing", "/employees", "/reports"]),
    },
    {
      name: "EMPLOYEE",
      label: "Employee",
      permissions: JSON.stringify(["/dashboard", "/employees"]),
    },
  ];

  const roles: Record<string, string> = {};
  for (const r of roleData) {
    const created = await prisma.role.create({ data: r });
    roles[r.name] = created.id;
  }

  // 2. Users (password for all demo accounts: "spmg2026")
  const passwordHash = await bcrypt.hash("spmg2026", 10);

  const adminUser = await prisma.user.create({
    data: {
      name: "Palaniappan M (Owner)",
      email: "owner@spmg.in",
      passwordHash,
      roleId: roles.ADMIN,
    },
  });

  await prisma.user.create({
    data: {
      name: "Karthikeyan S (Manager)",
      email: "manager@spmg.in",
      passwordHash,
      roleId: roles.MANAGER,
    },
  });

  await prisma.user.create({
    data: {
      name: "Murugesan V (Cutting Head)",
      email: "cutting@spmg.in",
      passwordHash,
      roleId: roles.CUTTING_HEAD,
      section: "CUTTING",
    },
  });

  await prisma.user.create({
    data: {
      name: "Selvi R (Stitching Head)",
      email: "stitching@spmg.in",
      passwordHash,
      roleId: roles.STITCHING_HEAD,
      section: "STITCHING",
    },
  });

  await prisma.user.create({
    data: {
      name: "Anand K (QC Head)",
      email: "qc@spmg.in",
      passwordHash,
      roleId: roles.QC_HEAD,
      section: "QC",
    },
  });

  await prisma.user.create({
    data: {
      name: "Lakshmi N (Accounts)",
      email: "accounts@spmg.in",
      passwordHash,
      roleId: roles.ACCOUNTS,
    },
  });

  const empUser = await prisma.user.create({
    data: {
      name: "Senthil Kumar P",
      email: "employee@spmg.in",
      passwordHash,
      roleId: roles.EMPLOYEE,
    },
  });

  // 3. Customers (Retail Shops)
  const customers = await Promise.all([
    prisma.customer.create({
      data: {
        shopName: "Sri Kumaran Textiles & Menswear",
        contactPerson: "Ramasamy G",
        phone: "+91 98422 11401",
        city: "Erode",
        gstNumber: "33AABCS1429B1Z5",
        pendingBalance: 48500,
      },
    }),
    prisma.customer.create({
      data: {
        shopName: "Pallipalayam Silks & Readymades",
        contactPerson: "Natarajan P",
        phone: "+91 94430 88219",
        city: "Pallipalayam",
        gstNumber: "33AADCP9012M1Z2",
        pendingBalance: 22000,
      },
    }),
    prisma.customer.create({
      data: {
        shopName: "Kovai Classic Men's Hub",
        contactPerson: "Prakash Raj",
        phone: "+91 98940 33712",
        city: "Coimbatore",
        gstNumber: "33AAECK4418K1Z9",
        pendingBalance: 0,
      },
    }),
    prisma.customer.create({
      data: {
        shopName: "Salem Royal Garments",
        contactPerson: "Vigneshwaran T",
        phone: "+91 97871 65023",
        city: "Salem",
        gstNumber: "33AABCR7721E1Z1",
        pendingBalance: 64000,
      },
    }),
    prisma.customer.create({
      data: {
        shopName: "Namakkal Cotton Bazaar",
        contactPerson: "Balaji M",
        phone: "+91 99441 51908",
        city: "Namakkal",
        gstNumber: "33AACCN2044D1Z8",
        pendingBalance: 15000,
      },
    }),
  ]);

  // 4. Suppliers
  const suppliers = await Promise.all([
    prisma.supplier.create({
      data: {
        name: "Bhavani Looms & Weaving Mills",
        contactPerson: "Subramanian S",
        phone: "+91 98427 19001",
        city: "Bhavani",
        materialFocus: "100% Cotton Poplin & Twill Cloth",
        pendingBalance: 75000,
      },
    }),
    prisma.supplier.create({
      data: {
        name: "Tiruppur Trims & Fasteners",
        contactPerson: "Dinesh Kumar",
        phone: "+91 98946 22190",
        city: "Tiruppur",
        materialFocus: "Shell Buttons, Interlining Collars",
        pendingBalance: 18500,
      },
    }),
    prisma.supplier.create({
      data: {
        name: "Madurai Coats & Threads Pvt Ltd",
        contactPerson: "Aravindhan R",
        phone: "+91 94421 77412",
        city: "Madurai",
        materialFocus: "Spun Polyester Sewing Threads",
        pendingBalance: 0,
      },
    }),
    prisma.supplier.create({
      data: {
        name: "Erode Packwell Industries",
        contactPerson: "Sathish B",
        phone: "+91 97509 44120",
        city: "Erode",
        materialFocus: "Shirt Boxes, Collar Bands & Tags",
        pendingBalance: 12000,
      },
    }),
  ]);

  // 5. Raw Materials
  const materials = await Promise.all([
    prisma.material.create({
      data: {
        code: "MAT-CLT-01",
        name: "100% Cotton Poplin (Ivory White)",
        category: "Cloth",
        unit: "meters",
        currentStock: 1450,
        reservedStock: 320,
        reorderLevel: 400,
        unitCost: 145,
      },
    }),
    prisma.material.create({
      data: {
        code: "MAT-CLT-02",
        name: "Giza Cotton Twill (Deep Indigo)",
        category: "Cloth",
        unit: "meters",
        currentStock: 280, // Low stock alert!
        reservedStock: 180,
        reorderLevel: 350,
        unitCost: 185,
      },
    }),
    prisma.material.create({
      data: {
        code: "MAT-CLT-03",
        name: "Linen-Cotton Blend (Terracotta Check)",
        category: "Cloth",
        unit: "meters",
        currentStock: 890,
        reservedStock: 120,
        reorderLevel: 300,
        unitCost: 210,
      },
    }),
    prisma.material.create({
      data: {
        code: "MAT-BTN-01",
        name: "Mother-of-Pearl 4-Hole Shirt Buttons",
        category: "Buttons",
        unit: "pcs",
        currentStock: 18500,
        reservedStock: 3600,
        reorderLevel: 5000,
        unitCost: 1.8,
      },
    }),
    prisma.material.create({
      data: {
        code: "MAT-THR-01",
        name: "40/2 Spun Polyester Thread Cone",
        category: "Thread",
        unit: "spools",
        currentStock: 42, // Low stock alert!
        reservedStock: 15,
        reorderLevel: 60,
        unitCost: 65,
      },
    }),
    prisma.material.create({
      data: {
        code: "MAT-CLR-01",
        name: "Fused Classic Spread Collar Interlining",
        category: "Collars",
        unit: "pcs",
        currentStock: 1200,
        reservedStock: 240,
        reorderLevel: 300,
        unitCost: 14,
      },
    }),
  ]);

  const [clothWhite, clothIndigo, clothLinen, buttons, thread, collars] = materials;

  // 6. Products & Variants + BOM + Finished Stock
  const prodFormal = await prisma.product.create({
    data: {
      code: "SPMG-FRM-101",
      name: "Pallipalayam Classic Poplin Formal",
      type: "Formal",
      basePrice: 680,
      costPrice: 390,
    },
  });

  const prodIndigo = await prisma.product.create({
    data: {
      code: "SPMG-TWL-204",
      name: "Kaveri Deep Indigo Twill Executive",
      type: "Formal",
      basePrice: 790,
      costPrice: 460,
    },
  });

  const prodLinen = await prisma.product.create({
    data: {
      code: "SPMG-LIN-308",
      name: "Atelier Terracotta Check Linen",
      type: "Linen",
      basePrice: 860,
      costPrice: 510,
    },
  });

  const variants = await Promise.all([
    prisma.productVariant.create({
      data: {
        sku: "SPMG-101-IVR-M",
        productId: prodFormal.id,
        size: "M",
        colour: "Ivory White",
        fabric: "100% Cotton Poplin",
      },
    }),
    prisma.productVariant.create({
      data: {
        sku: "SPMG-101-IVR-L",
        productId: prodFormal.id,
        size: "L",
        colour: "Ivory White",
        fabric: "100% Cotton Poplin",
      },
    }),
    prisma.productVariant.create({
      data: {
        sku: "SPMG-101-IVR-XL",
        productId: prodFormal.id,
        size: "XL",
        colour: "Ivory White",
        fabric: "100% Cotton Poplin",
      },
    }),
    prisma.productVariant.create({
      data: {
        sku: "SPMG-204-IND-M",
        productId: prodIndigo.id,
        size: "M",
        colour: "Deep Indigo",
        fabric: "Giza Cotton Twill",
      },
    }),
    prisma.productVariant.create({
      data: {
        sku: "SPMG-204-IND-L",
        productId: prodIndigo.id,
        size: "L",
        colour: "Deep Indigo",
        fabric: "Giza Cotton Twill",
      },
    }),
    prisma.productVariant.create({
      data: {
        sku: "SPMG-308-TER-L",
        productId: prodLinen.id,
        size: "L",
        colour: "Terracotta Check",
        fabric: "Linen-Cotton Blend",
      },
    }),
    prisma.productVariant.create({
      data: {
        sku: "SPMG-308-TER-XL",
        productId: prodLinen.id,
        size: "XL",
        colour: "Terracotta Check",
        fabric: "Linen-Cotton Blend",
      },
    }),
  ]);

  // BOM & Finished Stock for each variant
  for (const v of variants) {
    const clothId =
      v.colour === "Ivory White"
        ? clothWhite.id
        : v.colour === "Deep Indigo"
          ? clothIndigo.id
          : clothLinen.id;

    await prisma.bomItem.createMany({
      data: [
        { productVariantId: v.id, materialId: clothId, quantityPerShirt: 1.65 },
        { productVariantId: v.id, materialId: buttons.id, quantityPerShirt: 11 },
        { productVariantId: v.id, materialId: collars.id, quantityPerShirt: 1 },
        { productVariantId: v.id, materialId: thread.id, quantityPerShirt: 0.05 },
      ],
    });

    await prisma.finishedStock.create({
      data: {
        productVariantId: v.id,
        quantity: Math.floor(80 + Math.random() * 140),
      },
    });
  }

  // 7. Purchase Orders
  await prisma.purchaseOrder.create({
    data: {
      poNumber: "PO-2026-041",
      supplierId: suppliers[0].id,
      status: "RECEIVED",
      totalAmount: 145000,
      orderedDate: new Date("2026-12-01"),
      receivedDate: new Date("2026-12-04"),
      items: {
        create: [
          { materialId: clothWhite.id, quantity: 1000, unitCost: 145 },
        ],
      },
    },
  });

  await prisma.purchaseOrder.create({
    data: {
      poNumber: "PO-2026-042",
      supplierId: suppliers[1].id,
      status: "ORDERED",
      totalAmount: 36000,
      orderedDate: new Date("2026-12-14"),
      items: {
        create: [
          { materialId: buttons.id, quantity: 10000, unitCost: 1.8 },
          { materialId: collars.id, quantity: 1285, unitCost: 14 },
        ],
      },
    },
  });

  // 8. Stock Ledger
  await prisma.stockLedger.createMany({
    data: [
      {
        materialId: clothWhite.id,
        movementType: "IN",
        quantity: 1000,
        balanceAfter: 1770,
        reference: "PO-2026-041",
        notes: "Received from Bhavani Looms",
      },
      {
        materialId: clothWhite.id,
        movementType: "OUT",
        quantity: 320,
        balanceAfter: 1450,
        reference: "JOB-2026-011",
        notes: "Issued to Cutting Section for Order ORD-2026-101",
      },
      {
        materialId: clothIndigo.id,
        movementType: "OUT",
        quantity: 180,
        balanceAfter: 280,
        reference: "JOB-2026-012",
        notes: "Issued to Cutting Section — triggered low stock warning",
      },
      {
        materialId: buttons.id,
        movementType: "OUT",
        quantity: 2200,
        balanceAfter: 18500,
        reference: "JOB-2026-011",
        notes: "Button allocation for 200 Ivory Formal shirts",
      },
    ],
  });

  // 9. Orders & Production Jobs
  const ord1 = await prisma.order.create({
    data: {
      orderNumber: "ORD-2026-101",
      customerId: customers[0].id,
      orderType: "BULK",
      status: "IN_PRODUCTION",
      totalAmount: 136000,
      orderDate: new Date("2026-12-08"),
      dueDate: new Date("2026-12-22"),
      items: {
        create: [
          { productVariantId: variants[0].id, quantity: 100, unitPrice: 680 },
          { productVariantId: variants[1].id, quantity: 100, unitPrice: 680 },
        ],
      },
    },
  });

  const ord2 = await prisma.order.create({
    data: {
      orderNumber: "ORD-2026-102",
      customerId: customers[3].id,
      orderType: "BULK",
      status: "IN_PRODUCTION",
      totalAmount: 158000,
      orderDate: new Date("2026-12-10"),
      dueDate: new Date("2026-12-26"),
      items: {
        create: [
          { productVariantId: variants[3].id, quantity: 100, unitPrice: 790 },
          { productVariantId: variants[4].id, quantity: 100, unitPrice: 790 },
        ],
      },
    },
  });

  const ord3 = await prisma.order.create({
    data: {
      orderNumber: "ORD-2026-103",
      customerId: customers[1].id,
      orderType: "BULK",
      status: "DISPATCHED",
      totalAmount: 86000,
      orderDate: new Date("2026-11-28"),
      dueDate: new Date("2026-12-10"),
      items: {
        create: [
          { productVariantId: variants[5].id, quantity: 100, unitPrice: 860 },
        ],
      },
    },
  });

  const ord4 = await prisma.order.create({
    data: {
      orderNumber: "ORD-2026-104",
      customerId: customers[2].id,
      orderType: "DIRECT",
      status: "CONFIRMED",
      totalAmount: 51600,
      orderDate: new Date("2026-12-15"),
      dueDate: new Date("2026-12-29"),
      items: {
        create: [
          { productVariantId: variants[6].id, quantity: 60, unitPrice: 860 },
        ],
      },
    },
  });

  const stageNames = ["CUTTING", "STITCHING", "IRONING", "QC", "PACKING", "DISPATCH"];

  // Job 1: Currently in STITCHING
  await prisma.productionJob.create({
    data: {
      jobNumber: "JOB-2026-011",
      orderId: ord1.id,
      targetQty: 200,
      completedQty: 0,
      rejectedQty: 2,
      currentStage: "STITCHING",
      status: "ACTIVE",
      stages: {
        create: stageNames.map((s, idx) => ({
          stageName: s,
          status: idx === 0 ? "DONE" : idx === 1 ? "IN_PROGRESS" : "PENDING",
          processedQty: idx === 0 ? 200 : idx === 1 ? 125 : 0,
          rejectedQty: idx === 0 ? 2 : 0,
          notes: idx === 0 ? "All 200 panels cut cleanly" : idx === 1 ? "Collar & cuff attachment underway" : null,
        })),
      },
    },
  });

  // Job 2: Currently in CUTTING
  await prisma.productionJob.create({
    data: {
      jobNumber: "JOB-2026-012",
      orderId: ord2.id,
      targetQty: 200,
      completedQty: 0,
      rejectedQty: 0,
      currentStage: "CUTTING",
      status: "ACTIVE",
      stages: {
        create: stageNames.map((s, idx) => ({
          stageName: s,
          status: idx === 0 ? "IN_PROGRESS" : "PENDING",
          processedQty: idx === 0 ? 140 : 0,
        })),
      },
    },
  });

  // Job 3: Currently in QC
  await prisma.productionJob.create({
    data: {
      jobNumber: "JOB-2026-013",
      orderId: ord4.id,
      targetQty: 60,
      completedQty: 0,
      rejectedQty: 1,
      currentStage: "QC",
      status: "ACTIVE",
      stages: {
        create: stageNames.map((s, idx) => ({
          stageName: s,
          status: idx < 3 ? "DONE" : idx === 3 ? "IN_PROGRESS" : "PENDING",
          processedQty: idx < 3 ? 60 : idx === 3 ? 42 : 0,
          rejectedQty: idx === 3 ? 1 : 0,
        })),
      },
    },
  });

  // Damaged / QC reject items
  await prisma.damagedItem.create({
    data: {
      productVariantId: variants[6].id,
      quantity: 3,
      reason: "Minor sleeve stitch alignment fault",
      disposition: "REWORK",
      reportedStage: "QC",
    },
  });

  // 10. Invoices & Payments
  const inv1 = await prisma.invoice.create({
    data: {
      invoiceNumber: "INV-2026-089",
      orderId: ord3.id,
      customerId: customers[1].id,
      totalAmount: 86000,
      paidAmount: 64000,
      status: "PARTIAL",
      issuedDate: new Date("2026-12-10"),
      dueDate: new Date("2026-12-25"),
      items: {
        create: [
          {
            productVariantId: variants[5].id,
            quantity: 100,
            unitPrice: 860,
            lineTotal: 86000,
          },
        ],
      },
    },
  });

  await prisma.payment.create({
    data: {
      invoiceId: inv1.id,
      customerId: customers[1].id,
      amount: 64000,
      method: "NEFT",
      reference: "HDFC-NEFT-992104",
      paidDate: new Date("2026-12-11"),
    },
  });

  await prisma.invoice.create({
    data: {
      invoiceNumber: "INV-2026-090",
      orderId: ord1.id,
      customerId: customers[0].id,
      totalAmount: 136000,
      paidAmount: 87500,
      status: "PARTIAL",
      issuedDate: new Date("2026-12-12"),
      dueDate: new Date("2026-12-28"),
      items: {
        create: [
          {
            productVariantId: variants[0].id,
            quantity: 100,
            unitPrice: 680,
            lineTotal: 68000,
          },
          {
            productVariantId: variants[1].id,
            quantity: 100,
            unitPrice: 680,
            lineTotal: 68000,
          },
        ],
      },
    },
  });

  // 11. 10 Employees + Attendance + Leaves + Salaries
  const empSeed = [
    { empCode: "SPMG-001", name: "Senthil Kumar P", department: "Cutting", designation: "Master Cutter", phone: "+91 98422 10001", baseSalary: 22000, userId: empUser.id },
    { empCode: "SPMG-002", name: "Murugesan V", department: "Cutting", designation: "Cutting Supervisor", phone: "+91 98422 10002", baseSalary: 25000 },
    { empCode: "SPMG-003", name: "Selvi R", department: "Stitching", designation: "Senior Tailor", phone: "+91 98422 10003", baseSalary: 21000 },
    { empCode: "SPMG-004", name: "Kavitha M", department: "Stitching", designation: "Collar Specialist", phone: "+91 98422 10004", baseSalary: 18500 },
    { empCode: "SPMG-005", name: "Raja S", department: "Stitching", designation: "Buttonhole Operator", phone: "+91 98422 10005", baseSalary: 17500 },
    { empCode: "SPMG-006", name: "Velmurugan K", department: "Ironing", designation: "Steam Press Operator", phone: "+91 98422 10006", baseSalary: 16500 },
    { empCode: "SPMG-007", name: "Anand K", department: "QC", designation: "Quality Inspector", phone: "+91 98422 10007", baseSalary: 23000 },
    { empCode: "SPMG-008", name: "Deepa N", department: "QC", designation: "Finishing Checker", phone: "+91 98422 10008", baseSalary: 17000 },
    { empCode: "SPMG-009", name: "Prabhu T", department: "Packing", designation: "Packing & Dispatch Lead", phone: "+91 98422 10009", baseSalary: 18000 },
    { empCode: "SPMG-010", name: "Lakshmi N", department: "Office", designation: "Accounts Executive", phone: "+91 98422 10010", baseSalary: 26000 },
  ];

  const today = new Date("2026-12-17T00:00:00.000Z");
  for (let i = 0; i < empSeed.length; i++) {
    const emp = await prisma.employee.create({ data: empSeed[i] });
    await prisma.attendance.create({
      data: {
        employeeId: emp.id,
        date: today,
        status: i === 4 ? "LEAVE" : "PRESENT",
        overtimeHours: i < 3 ? 2 : 0,
      },
    });
    const presentDays = i === 4 ? 24 : 26;
    const absentDeduction = i === 4 ? Math.round((emp.baseSalary / 26) * 2) : 0;
    const overtimePay = i < 3 ? 1200 : 0;
    await prisma.salary.create({
      data: {
        employeeId: emp.id,
        month: "2026-12",
        workingDays: 26,
        presentDays,
        overtimePay,
        absentDeduction,
        netSalary: emp.baseSalary - absentDeduction + overtimePay,
        status: "PROCESSED",
      },
    });
    if (i === 4) {
      await prisma.leave.create({
        data: {
          employeeId: emp.id,
          startDate: new Date("2026-12-17"),
          endDate: new Date("2026-12-18"),
          reason: "Family function in Erode",
          status: "APPROVED",
        },
      });
    }
  }

  // 12. Notifications & Audit Logs
  await prisma.notification.createMany({
    data: [
      {
        userId: adminUser.id,
        title: "Low Raw Material Alert",
        message: "Giza Cotton Twill (Deep Indigo) is at 280m (below 350m reorder level).",
        type: "ALERT",
      },
      {
        userId: adminUser.id,
        title: "Thread Stock Critical",
        message: "40/2 Spun Polyester Thread Cone is at 42 spools (reorder level: 60).",
        type: "ALERT",
      },
      {
        userId: adminUser.id,
        title: "Cutting Completed for JOB-2026-011",
        message: "Cutting section finished 200 shirts for Sri Kumaran Textiles; moved to Stitching.",
        type: "STAGE_UPDATE",
      },
    ],
  });

  await prisma.auditLog.create({
    data: {
      userId: adminUser.id,
      action: "SEED_INITIALIZED",
      entity: "SYSTEM",
      entityId: "SPMG-ERP",
      details: "Initialized Shri Palani Murugan Garments ERP dataset",
    },
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
