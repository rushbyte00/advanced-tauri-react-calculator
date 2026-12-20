import { useMemo, useState } from "react";
import { getGeneralMath } from "../lib/mathjs";
import { ArrowLeftRight } from "lucide-react";

interface UnitDef {
  id: string;
  label: string;
  unit: string;
}

interface Category {
  id: string;
  label: string;
  units: UnitDef[];
}

const CATEGORIES: Category[] = [
  {
    id: "length",
    label: "Length",
    units: [
      { id: "m", label: "Meter", unit: "m" },
      { id: "km", label: "Kilometer", unit: "km" },
      { id: "cm", label: "Centimeter", unit: "cm" },
      { id: "mm", label: "Millimeter", unit: "mm" },
      { id: "mi", label: "Mile", unit: "mi" },
      { id: "yd", label: "Yard", unit: "yd" },
      { id: "ft", label: "Foot", unit: "ft" },
      { id: "in", label: "Inch", unit: "in" },
    ],
  },
  {
    id: "mass",
    label: "Mass",
    units: [
      { id: "kg", label: "Kilogram", unit: "kg" },
      { id: "g", label: "Gram", unit: "g" },
      { id: "mg", label: "Milligram", unit: "mg" },
      { id: "tonne", label: "Tonne", unit: "tonne" },
      { id: "lbm", label: "Pound", unit: "lbm" },
      { id: "oz", label: "Ounce", unit: "oz" },
      { id: "stone", label: "Stone", unit: "stone" },
    ],
  },
  {
    id: "temperature",
    label: "Temperature",
    units: [
      { id: "degC", label: "Celsius", unit: "degC" },
      { id: "degF", label: "Fahrenheit", unit: "degF" },
      { id: "K", label: "Kelvin", unit: "K" },
    ],
  },
  {
    id: "area",
    label: "Area",
    units: [
      { id: "m2", label: "Sq. Meter", unit: "m2" },
      { id: "sqft", label: "Sq. Foot", unit: "sqft" },
      { id: "sqin", label: "Sq. Inch", unit: "sqin" },
      { id: "sqyd", label: "Sq. Yard", unit: "sqyd" },
      { id: "sqmi", label: "Sq. Mile", unit: "sqmi" },
      { id: "acre", label: "Acre", unit: "acre" },
    ],
  },
  {
    id: "volume",
    label: "Volume",
    units: [
      { id: "L", label: "Liter", unit: "L" },
      { id: "mL", label: "Milliliter", unit: "mL" },
      { id: "m3", label: "Cubic Meter", unit: "m3" },
      { id: "gal", label: "Gallon", unit: "gal" },
      { id: "qt", label: "Quart", unit: "qt" },
      { id: "pt", label: "Pint", unit: "pt" },
      { id: "cup", label: "Cup", unit: "cup" },
    ],
  },
  {
    id: "speed",
    label: "Speed",
    units: [
      { id: "m/s", label: "Meters/sec", unit: "m/s" },
      { id: "km/h", label: "Km/h", unit: "km/h" },
      { id: "mi/h", label: "Mph", unit: "mi/h" },
      { id: "ft/s", label: "Feet/sec", unit: "ft/s" },
    ],
  },
  {
    id: "time",
    label: "Time",
    units: [
      { id: "second", label: "Second", unit: "second" },
      { id: "minute", label: "Minute", unit: "minute" },
      { id: "hour", label: "Hour", unit: "hour" },
      { id: "day", label: "Day", unit: "day" },
      { id: "week", label: "Week", unit: "week" },
      { id: "month", label: "Month", unit: "month" },
      { id: "year", label: "Year", unit: "year" },
    ],
  },
  {
    id: "data",
    label: "Data",
    units: [
      { id: "bytes", label: "Bytes", unit: "bytes" },
      { id: "kilobytes", label: "Kilobytes", unit: "kilobytes" },
      { id: "megabytes", label: "Megabytes", unit: "megabytes" },
      { id: "gigabytes", label: "Gigabytes", unit: "gigabytes" },
      { id: "terabytes", label: "Terabytes", unit: "terabytes" },
      { id: "kibibytes", label: "Kibibytes", unit: "kibibytes" },
      { id: "mebibytes", label: "Mebibytes", unit: "mebibytes" },
      { id: "gibibytes", label: "Gibibytes", unit: "gibibytes" },
      { id: "bits", label: "Bits", unit: "bits" },
    ],
  },
  {
    id: "pressure",
    label: "Pressure",
    units: [
      { id: "Pa", label: "Pascal", unit: "Pa" },
      { id: "bar", label: "Bar", unit: "bar" },
      { id: "atm", label: "Atmosphere", unit: "atm" },
      { id: "psi", label: "PSI", unit: "psi" },
      { id: "torr", label: "Torr", unit: "torr" },
    ],
  },
  {
    id: "energy",
    label: "Energy",
    units: [
      { id: "J", label: "Joule", unit: "J" },
      { id: "kJ", label: "Kilojoule", unit: "kJ" },
      { id: "Wh", label: "Watt-hour", unit: "Wh" },
      { id: "eV", label: "Electronvolt", unit: "eV" },
      { id: "BTU", label: "BTU", unit: "BTU" },
    ],
  },
  {
    id: "angle",
    label: "Angle",
    units: [
      { id: "rad", label: "Radian", unit: "rad" },
      { id: "deg", label: "Degree", unit: "deg" },
      { id: "grad", label: "Gradian", unit: "grad" },
    ],
  },
];

export default function UnitConverter() {
  const math = useMemo(getGeneralMath, []);
  const [categoryId, setCategoryId] = useState("length");
  const category = useMemo(() => CATEGORIES.find((c) => c.id === categoryId)!, [categoryId]);
  const [fromUnit, setFromUnit] = useState(category.units[0].unit);
  const [toUnit, setToUnit] = useState(category.units[1]?.unit ?? category.units[0].unit);
  const [value, setValue] = useState("1");

  function changeCategory(id: string) {
    const cat = CATEGORIES.find((c) => c.id === id)!;
    setCategoryId(id);
    setFromUnit(cat.units[0].unit);
    setToUnit(cat.units[1]?.unit ?? cat.units[0].unit);
  }

  const converted = useMemo(() => {
    try {
      const num = parseFloat(value);
      if (Number.isNaN(num)) return "";
      const u = math.unit(num, fromUnit);
      const result = u.toNumber(toUnit);
      return math.format(result, { precision: 10 });
    } catch {
      return "Invalid";
    }
  }, [value, fromUnit, toUnit]);

  function swap() {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  }

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => changeCategory(c.id)}
            className={
              "whitespace-nowrap px-3 py-1.5 text-xs sm:text-sm rounded-xl border transition-colors " +
              (categoryId === c.id
                ? "bg-indigo-500 border-indigo-400 text-white shadow"
                : "bg-white/5 border-white/5 text-slate-400 hover:text-slate-200")
            }
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-black/30 border border-white/5 p-5 space-y-3">
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wider text-slate-500">From</label>
          <div className="flex gap-2">
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              inputMode="decimal"
              className="flex-1 min-w-0 rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-lg text-white outline-none focus:border-indigo-400"
            />
            <select
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="rounded-xl bg-white/5 border border-white/10 px-2 py-2.5 text-sm text-slate-200 outline-none focus:border-indigo-400"
            >
              {category.units.map((u) => (
                <option className="bg-slate-800" key={u.id} value={u.unit}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-center">
          <button
            onClick={swap}
            className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-indigo-300"
            title="Swap units"
          >
            <ArrowLeftRight size={18} />
          </button>
        </div>

        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wider text-slate-500">To</label>
          <div className="flex gap-2">
            <div className="flex-1 min-w-0 rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-lg text-white overflow-x-auto whitespace-nowrap">
              {converted || "0"}
            </div>
            <select
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="rounded-xl bg-white/5 border border-white/10 px-2 py-2.5 text-sm text-slate-200 outline-none focus:border-indigo-400"
            >
              {category.units.map((u) => (
                <option className="bg-slate-800" key={u.id} value={u.unit}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
