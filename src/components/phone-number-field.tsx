"use client";

import { useEffect, useState } from "react";
import { countryDialCodes } from "@/lib/country-dial-codes";

function splitNumber(value: string) {
  const match = countryDialCodes
    .filter((country) => value.startsWith(country.code))
    .sort((a, b) => b.code.length - a.code.length)[0];
  return match ? { code: match.code, local: value.slice(match.code.length).trim() } : { code: "+91", local: value.replace(/^\+/, "") };
}

export function PhoneNumberField({ value, onChange, required = false }: { value: string; onChange: (value: string) => void; required?: boolean }) {
  const [countryCode, setCountryCode] = useState(() => splitNumber(value).code);
  const [localNumber, setLocalNumber] = useState(() => splitNumber(value).local);

  useEffect(() => {
    const parsed = splitNumber(value);
    setCountryCode(parsed.code);
    setLocalNumber(parsed.local);
  }, [value]);

  function update(nextCode: string, nextLocal: string) {
    setCountryCode(nextCode);
    setLocalNumber(nextLocal);
    onChange(nextLocal.trim() ? `${nextCode}${nextLocal.replace(/[^\d]/g, "")}` : "");
  }

  return <div className="phone-number-field">
    <select aria-label="Country calling code" value={countryCode} onChange={(event) => update(event.target.value, localNumber)}>
      {countryDialCodes.map((country) => <option key={`${country.region}-${country.code}`} value={country.code}>{country.name} ({country.code})</option>)}
    </select>
    <input type="tel" autoComplete="tel-national" inputMode="tel" placeholder="Mobile number" aria-label="Mobile number" value={localNumber} required={required} onChange={(event) => update(countryCode, event.target.value)} />
    <input type="hidden" name="mobile" value={value} />
  </div>;
}
