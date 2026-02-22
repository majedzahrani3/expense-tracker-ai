"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { saveExpenses } from "@/lib/storage";
import { Expense } from "@/lib/types";
import { generateId } from "@/lib/utils";
import { subDays, subMonths, format } from "date-fns";

function d(daysAgo: number): string {
  return format(subDays(new Date(), daysAgo), "yyyy-MM-dd");
}

function m(monthsAgo: number, dayOfMonth: number): string {
  const base = subMonths(new Date(), monthsAgo);
  base.setDate(dayOfMonth);
  return format(base, "yyyy-MM-dd");
}

const SAMPLE_EXPENSES: Omit<Expense, "id" | "createdAt">[] = [
  // This month
  { amount: 68.40,  category: "Food",           description: "Weekly groceries — Whole Foods",     date: d(1)  },
  { amount: 14.50,  category: "Food",           description: "Lunch with team",                    date: d(2)  },
  { amount: 45.00,  category: "Transportation", description: "Uber rides this week",               date: d(2)  },
  { amount: 120.00, category: "Bills",          description: "Electricity bill",                   date: d(3)  },
  { amount: 9.99,   category: "Entertainment",  description: "Netflix subscription",               date: d(4)  },
  { amount: 34.90,  category: "Shopping",       description: "New notebook & pens",                date: d(5)  },
  { amount: 22.00,  category: "Food",           description: "Coffee shop — working remotely",     date: d(6)  },
  { amount: 89.99,  category: "Bills",          description: "Internet bill",                      date: d(7)  },
  { amount: 54.20,  category: "Food",           description: "Dinner out — Thai restaurant",       date: d(8)  },
  { amount: 15.99,  category: "Entertainment",  description: "Spotify Premium",                    date: d(9)  },
  { amount: 200.00, category: "Shopping",       description: "Winter jacket on sale",              date: d(10) },
  { amount: 12.50,  category: "Transportation", description: "Metro card top-up",                  date: d(11) },

  // 1 month ago
  { amount: 72.30,  category: "Food",           description: "Grocery run — Trader Joe's",        date: m(1, 3)  },
  { amount: 18.00,  category: "Food",           description: "Sushi takeout",                     date: m(1, 5)  },
  { amount: 60.00,  category: "Transportation", description: "Gas fill-up",                       date: m(1, 7)  },
  { amount: 1200.00,category: "Bills",          description: "Rent",                              date: m(1, 1)  },
  { amount: 25.00,  category: "Entertainment",  description: "Movie tickets × 2",                 date: m(1, 12) },
  { amount: 149.99, category: "Shopping",       description: "Running shoes",                     date: m(1, 15) },
  { amount: 8.50,   category: "Food",           description: "Morning bagel & coffee",            date: m(1, 18) },
  { amount: 45.00,  category: "Bills",          description: "Phone bill",                        date: m(1, 20) },
  { amount: 32.00,  category: "Entertainment",  description: "Concert streaming ticket",          date: m(1, 22) },
  { amount: 19.99,  category: "Other",          description: "Cloud storage subscription",        date: m(1, 25) },

  // 2 months ago
  { amount: 65.10,  category: "Food",           description: "BBQ ingredients",                   date: m(2, 4)  },
  { amount: 30.00,  category: "Transportation", description: "Parking fees",                      date: m(2, 6)  },
  { amount: 1200.00,category: "Bills",          description: "Rent",                              date: m(2, 1)  },
  { amount: 78.50,  category: "Shopping",       description: "Home office supplies",              date: m(2, 9)  },
  { amount: 14.99,  category: "Entertainment",  description: "Audible subscription",              date: m(2, 10) },
  { amount: 55.00,  category: "Food",           description: "Restaurant dinner",                 date: m(2, 14) },
  { amount: 120.00, category: "Bills",          description: "Electricity bill",                  date: m(2, 15) },
  { amount: 99.00,  category: "Shopping",       description: "Headphone stand & desk accessories",date: m(2, 19) },
  { amount: 28.40,  category: "Food",           description: "Breakfast café — weekend",          date: m(2, 21) },
  { amount: 40.00,  category: "Transportation", description: "Car wash & detailing",              date: m(2, 23) },
  { amount: 22.50,  category: "Other",          description: "Charity donation",                  date: m(2, 27) },

  // 3 months ago
  { amount: 1200.00,category: "Bills",          description: "Rent",                              date: m(3, 1)  },
  { amount: 80.00,  category: "Food",           description: "Grocery week 1",                    date: m(3, 5)  },
  { amount: 75.00,  category: "Food",           description: "Grocery week 3",                    date: m(3, 19) },
  { amount: 35.00,  category: "Transportation", description: "Rideshare — airport trip",          date: m(3, 8)  },
  { amount: 340.00, category: "Entertainment",  description: "Weekend getaway hotel",              date: m(3, 10) },
  { amount: 68.00,  category: "Shopping",       description: "Amazon order — kitchen gadgets",    date: m(3, 12) },
  { amount: 90.00,  category: "Bills",          description: "Internet & streaming bundle",       date: m(3, 15) },
  { amount: 45.00,  category: "Food",           description: "Team lunch (reimbursed next month)",date: m(3, 17) },
  { amount: 15.00,  category: "Other",          description: "Parking meter — downtown",          date: m(3, 22) },

  // 4 months ago
  { amount: 1200.00,category: "Bills",          description: "Rent",                              date: m(4, 1)  },
  { amount: 62.80,  category: "Food",           description: "Grocery haul",                      date: m(4, 4)  },
  { amount: 110.00, category: "Bills",          description: "Electricity bill — AC heavy month", date: m(4, 12) },
  { amount: 175.00, category: "Shopping",       description: "Birthday gifts",                    date: m(4, 16) },
  { amount: 50.00,  category: "Entertainment",  description: "Art museum membership",             date: m(4, 18) },
  { amount: 28.00,  category: "Transportation", description: "Bus pass monthly",                  date: m(4, 20) },
  { amount: 33.00,  category: "Food",           description: "Pizza night",                       date: m(4, 24) },
  { amount: 12.99,  category: "Other",          description: "Domain renewal",                    date: m(4, 28) },

  // 5 months ago
  { amount: 1200.00,category: "Bills",          description: "Rent",                              date: m(5, 1)  },
  { amount: 58.50,  category: "Food",           description: "Grocery run",                       date: m(5, 6)  },
  { amount: 250.00, category: "Shopping",       description: "New backpack — travel",             date: m(5, 10) },
  { amount: 92.00,  category: "Bills",          description: "Electric + gas bills",              date: m(5, 14) },
  { amount: 60.00,  category: "Entertainment",  description: "Escape room with friends",          date: m(5, 18) },
  { amount: 44.00,  category: "Transportation", description: "Taxi rides — various",              date: m(5, 21) },
  { amount: 26.00,  category: "Food",           description: "Smoothie bar — post gym",           date: m(5, 25) },
  { amount: 39.99,  category: "Other",          description: "Software license",                  date: m(5, 27) },
];

export default function SeedPage() {
  const router = useRouter();
  const [status, setStatus] = useState("Generating sample data...");
  const [count, setCount] = useState(0);

  useEffect(() => {
    const expenses: Expense[] = SAMPLE_EXPENSES.map((e) => ({
      ...e,
      id: generateId(),
      createdAt: new Date().toISOString(),
    }));

    saveExpenses(expenses);
    setCount(expenses.length);
    setStatus(`Loaded ${expenses.length} sample expenses. Redirecting...`);

    const timer = setTimeout(() => router.push("/"), 1500);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      <p className="text-slate-600 text-sm font-medium">{status}</p>
      {count > 0 && (
        <p className="text-xs text-slate-400">
          {count} expenses across 6 months, all categories
        </p>
      )}
    </div>
  );
}
