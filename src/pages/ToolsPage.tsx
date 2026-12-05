import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calculator, Columns3, FileSpreadsheet, Info } from 'lucide-react';
import { dataService } from '../services/dataService';
import type { Project } from '../types';
import { formatINRCurrency, formatINRFull } from '../utils/formatters';
import { PageShell, RevealBlock, SectionEyebrow } from '../components/motion/MotionPrimitives';
import { SEOHead } from '../components/common/SEOHead';

interface RegionPreset {
  label: string;
  stampDutyPct: number;
  registrationPct: number;
  gstPct: number;
}

const REGION_PRESETS: Record<string, RegionPreset> = {
  Mumbai: { label: 'Maharashtra — Mumbai Metro', stampDutyPct: 6.0, registrationPct: 1.0, gstPct: 5.0 },
  Bengaluru: { label: 'Karnataka — Bengaluru Urban', stampDutyPct: 5.0, registrationPct: 1.0, gstPct: 5.0 },
  Gurugram: { label: 'Haryana — Gurugram', stampDutyPct: 7.0, registrationPct: 0.5, gstPct: 5.0 },
  Kochi: { label: 'Kerala — Kochi', stampDutyPct: 8.0, registrationPct: 2.0, gstPct: 5.0 },
  Hyderabad: { label: 'Telangana — Hyderabad', stampDutyPct: 5.5, registrationPct: 0.5, gstPct: 5.0 },
};

export function ToolsPage() {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'compare' ? 'compare' : 'emi';
  const initialPrice = Number(searchParams.get('price')) || 145000000;
  const initialCity = searchParams.get('city') || 'Mumbai';
  const initialCompareIds = (searchParams.get('ids') || '').split(',').filter(Boolean);

  const [activeTab, setActiveTab] = useState<'emi' | 'cost' | 'compare'>(initialTab);
  const [projects, setProjects] = useState<Project[]>([]);

  // EMI Calculator State
  const [propertyPrice, setPropertyPrice] = useState<number>(initialPrice);
  const [downPaymentPct, setDownPaymentPct] = useState<number>(25);
  const [interestRate, setInterestRate] = useState<number>(8.65);
  const [tenureYears, setTenureYears] = useState<number>(20);

  // Cost Estimator State
  const [regionKey, setRegionKey] = useState<string>(
    REGION_PRESETS[initialCity] ? initialCity : 'Mumbai',
  );
  const [stampDutyPct, setStampDutyPct] = useState<number>(
    (REGION_PRESETS[initialCity] || REGION_PRESETS.Mumbai).stampDutyPct,
  );
  const [registrationPct, setRegistrationPct] = useState<number>(
    (REGION_PRESETS[initialCity] || REGION_PRESETS.Mumbai).registrationPct,
  );
  const [otherChargesInr, setOtherChargesInr] = useState<number>(2500000);
  const [isUnderConstruction, setIsUnderConstruction] = useState<boolean>(true);

  // Compare State
  const [selectedCompareIds, setSelectedCompareIds] = useState<string[]>(initialCompareIds);

  const hasInitialCompareIds = initialCompareIds.length > 0;

  useEffect(() => {
    dataService.getProjects().then((list) => {
      setProjects(list);
      if (!hasInitialCompareIds && list.length >= 3) {
        setSelectedCompareIds([list[0].id, list[2].id, list[3].id]);
      }
    });
  }, [hasInitialCompareIds]);

  // EMI Computation
  const emiStats = useMemo(() => {
    const downPayment = (propertyPrice * downPaymentPct) / 100;
    const loanAmount = Math.max(0, propertyPrice - downPayment);
    const monthlyRate = interestRate / 12 / 100;
    const months = tenureYears * 12;

    let monthlyEmi = 0;
    if (monthlyRate > 0 && months > 0) {
      const factor = Math.pow(1 + monthlyRate, months);
      monthlyEmi = (loanAmount * monthlyRate * factor) / (factor - 1);
    } else if (months > 0) {
      monthlyEmi = loanAmount / months;
    }

    const totalPayable = monthlyEmi * months;
    const totalInterest = Math.max(0, totalPayable - loanAmount);
    const interestSharePct = totalPayable > 0 ? (totalInterest / totalPayable) * 100 : 0;

    return { downPayment, loanAmount, monthlyEmi, totalInterest, totalPayable, interestSharePct };
  }, [propertyPrice, downPaymentPct, interestRate, tenureYears]);

  // Property Cost Estimator Computation
  const costStats = useMemo(() => {
    const baseCost = propertyPrice;
    const stampDuty = (baseCost * stampDutyPct) / 100;
    const registration = (baseCost * registrationPct) / 100;
    const gst = isUnderConstruction ? (baseCost * 5) / 100 : 0;
    const totalEstimated = baseCost + stampDuty + registration + gst + otherChargesInr;

    return { baseCost, stampDuty, registration, gst, totalEstimated };
  }, [propertyPrice, stampDutyPct, registrationPct, otherChargesInr, isUnderConstruction]);

  const comparedProjects = useMemo(
    () => projects.filter((p) => selectedCompareIds.includes(p.id)).slice(0, 3),
    [projects, selectedCompareIds],
  );

  const toggleCompareId = (id: string) => {
    setSelectedCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  return (
    <PageShell>
      <SEOHead
        title="Financial Tools & Project Comparison"
        description="Interactive EMI Calculator, Configurable Stamp Duty & Cost Estimator, and Side-by-Side AUREVIA Project Comparison."
        canonicalPath="/tools"
      />

      <section className="border-b border-[#F5F1E8]/10 bg-[#101216] pb-14 pt-36">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <RevealBlock>
            <SectionEyebrow label="Advisory Workbench" />
            <h1 className="mt-4 font-serif text-5xl text-[#F5F1E8] sm:text-6xl">
              Calculators &amp; Comparison Desk
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-[#A5A5A5]">
              Evaluate monthly financing, configure location-specific statutory estimates, or compare
              AUREVIA landmarks side by side.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {[
                { key: 'emi', label: 'EMI Calculator', icon: Calculator },
                { key: 'cost', label: 'Property Cost Estimator', icon: FileSpreadsheet },
                { key: 'compare', label: 'Project Comparison', icon: Columns3 },
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setActiveTab(t.key as 'emi' | 'cost' | 'compare')}
                    className={`inline-flex items-center gap-2 border px-5 py-3 text-xs uppercase tracking-[0.2em] transition-colors ${
                      active
                        ? 'border-[#C8A96E] bg-[#C8A96E] text-[#101216]'
                        : 'border-[#F5F1E8]/15 text-[#A5A5A5] hover:border-[#C8A96E]/50 hover:text-[#F5F1E8]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </RevealBlock>
        </div>
      </section>

      <section className="bg-[#14171D] py-16 lg:py-24">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          {/* TAB 1: EMI CALCULATOR */}
          {activeTab === 'emi' && (
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="space-y-6 border border-[#F5F1E8]/12 bg-[#101216] p-7 sm:p-10 lg:col-span-7">
                <h2 className="font-serif text-3xl text-[#F5F1E8]">Home Loan EMI Planner</h2>

                <div>
                  <div className="flex justify-between text-xs">
                    <span className="uppercase tracking-[0.18em] text-[#A5A5A5]">
                      Property Price
                    </span>
                    <span className="font-mono text-[#C8A96E]">
                      {formatINRCurrency(propertyPrice)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={50000000}
                    max={450000000}
                    step={2500000}
                    value={propertyPrice}
                    onChange={(e) => setPropertyPrice(Number(e.target.value))}
                    className="mt-3 w-full accent-[#C8A96E]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs">
                    <span className="uppercase tracking-[0.18em] text-[#A5A5A5]">
                      Down Payment ({downPaymentPct}%)
                    </span>
                    <span className="font-mono text-[#F5F1E8]">
                      {formatINRCurrency(emiStats.downPayment)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={80}
                    step={5}
                    value={downPaymentPct}
                    onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                    className="mt-3 w-full accent-[#C8A96E]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <div className="flex justify-between text-xs">
                      <span className="uppercase tracking-[0.18em] text-[#A5A5A5]">
                        Interest Rate (% p.a.)
                      </span>
                      <span className="font-mono text-[#C8A96E]">{interestRate.toFixed(2)}%</span>
                    </div>
                    <input
                      type="range"
                      min={6.5}
                      max={12}
                      step={0.05}
                      value={interestRate}
                      onChange={(e) => setInterestRate(Number(e.target.value))}
                      className="mt-3 w-full accent-[#C8A96E]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs">
                      <span className="uppercase tracking-[0.18em] text-[#A5A5A5]">
                        Loan Duration
                      </span>
                      <span className="font-mono text-[#F5F1E8]">{tenureYears} Years</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={30}
                      step={1}
                      value={tenureYears}
                      onChange={(e) => setTenureYears(Number(e.target.value))}
                      className="mt-3 w-full accent-[#C8A96E]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between border border-[#C8A96E]/35 bg-[#101216] p-7 sm:p-10 lg:col-span-5">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.24em] text-[#C8A96E]">
                    Estimated Monthly EMI
                  </span>
                  <div className="mt-2 font-serif text-5xl text-[#F5F1E8]">
                    {formatINRFull(emiStats.monthlyEmi)}
                    <span className="text-base font-sans text-[#A5A5A5]"> / mo</span>
                  </div>

                  {/* Principal vs Interest Bar */}
                  <div className="mt-8">
                    <div className="flex h-2 w-full overflow-hidden bg-[#191D24]">
                      <div
                        style={{ width: `${100 - emiStats.interestSharePct}%` }}
                        className="bg-[#C8A96E]"
                      />
                      <div
                        style={{ width: `${emiStats.interestSharePct}%` }}
                        className="bg-[#F5F1E8]/30"
                      />
                    </div>
                    <div className="mt-2 flex justify-between text-[11px] text-[#A5A5A5]">
                      <span>Principal ({(100 - emiStats.interestSharePct).toFixed(0)}%)</span>
                      <span>Interest ({emiStats.interestSharePct.toFixed(0)}%)</span>
                    </div>
                  </div>

                  <div className="mt-8 space-y-3 border-t border-[#F5F1E8]/10 pt-5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#A5A5A5]">Loan Amount</span>
                      <span className="font-mono text-[#F5F1E8]">
                        {formatINRCurrency(emiStats.loanAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A5A5A5]">Total Interest Payable</span>
                      <span className="font-mono text-[#C8A96E]">
                        {formatINRCurrency(emiStats.totalInterest)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#F5F1E8]/10 pt-3 font-semibold">
                      <span className="text-[#F5F1E8]">Total Outflow</span>
                      <span className="font-mono text-[#F5F1E8]">
                        {formatINRCurrency(emiStats.totalPayable)}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="mt-6 text-[11px] text-[#A5A5A5]">
                  Illustrative calculation only. Actual sanction terms depend on lender underwriting.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: PROPERTY COST ESTIMATOR */}
          {activeTab === 'cost' && (
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="space-y-6 border border-[#F5F1E8]/12 bg-[#101216] p-7 sm:p-10 lg:col-span-6">
                <h2 className="font-serif text-3xl text-[#F5F1E8]">
                  Configurable Acquisition Estimator
                </h2>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                    Location / Jurisdiction Preset
                  </label>
                  <select
                    value={regionKey}
                    onChange={(e) => {
                      const key = e.target.value;
                      setRegionKey(key);
                      setStampDutyPct(REGION_PRESETS[key].stampDutyPct);
                      setRegistrationPct(REGION_PRESETS[key].registrationPct);
                    }}
                    className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                  >
                    {Object.entries(REGION_PRESETS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                    Base Property Consideration (INR)
                  </label>
                  <input
                    type="number"
                    step={500000}
                    value={propertyPrice}
                    onChange={(e) => setPropertyPrice(Math.max(0, Number(e.target.value)))}
                    className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 font-mono text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                      Stamp Duty (%)
                    </label>
                    <input
                      type="number"
                      step={0.1}
                      value={stampDutyPct}
                      onChange={(e) => setStampDutyPct(Math.max(0, Number(e.target.value)))}
                      className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 font-mono text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                      Registration Charge (%)
                    </label>
                    <input
                      type="number"
                      step={0.1}
                      value={registrationPct}
                      onChange={(e) => setRegistrationPct(Math.max(0, Number(e.target.value)))}
                      className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 font-mono text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                    Club, Corpus &amp; Legal Charges (INR)
                  </label>
                  <input
                    type="number"
                    step={100000}
                    value={otherChargesInr}
                    onChange={(e) => setOtherChargesInr(Math.max(0, Number(e.target.value)))}
                    className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-4 py-3 font-mono text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                  />
                </div>

                <label className="flex items-center gap-2.5 text-xs text-[#A5A5A5]">
                  <input
                    type="checkbox"
                    checked={isUnderConstruction}
                    onChange={(e) => setIsUnderConstruction(e.target.checked)}
                    className="accent-[#C8A96E]"
                  />
                  <span>Include Under-Construction GST (5% indicative)</span>
                </label>
              </div>

              <div className="flex flex-col justify-between border border-[#C8A96E]/35 bg-[#101216] p-7 sm:p-10 lg:col-span-6">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.24em] text-[#C8A96E]">
                    Total Estimated Acquisition Outlay
                  </span>
                  <div className="mt-2 font-serif text-5xl text-[#C8A96E]">
                    {formatINRCurrency(costStats.totalEstimated)}
                  </div>

                  <div className="mt-8 space-y-4 border-t border-[#F5F1E8]/10 pt-6 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#A5A5A5]">Base Property Cost</span>
                      <span className="font-mono text-[#F5F1E8]">
                        {formatINRFull(costStats.baseCost)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A5A5A5]">
                        Estimated Stamp Duty ({stampDutyPct}%)
                      </span>
                      <span className="font-mono text-[#F5F1E8]">
                        {formatINRFull(costStats.stampDuty)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A5A5A5]">
                        Estimated Registration ({registrationPct}%)
                      </span>
                      <span className="font-mono text-[#F5F1E8]">
                        {formatINRFull(costStats.registration)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A5A5A5]">
                        GST {isUnderConstruction ? '(5%)' : '(OC Exempt)'}
                      </span>
                      <span className="font-mono text-[#F5F1E8]">
                        {formatINRFull(costStats.gst)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A5A5A5]">Additional Club &amp; Legal Charges</span>
                      <span className="font-mono text-[#F5F1E8]">
                        {formatINRFull(otherChargesInr)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex items-start gap-2.5 border border-[#C8A96E]/25 bg-[#191D24] p-4 text-xs text-[#A5A5A5]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A96E]" />
                  <span>
                    All statutory percentages and additional charges above are configurable
                    demonstration estimates. Consult legal/tax counsel for prevailing state rates.
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PROJECT COMPARISON */}
          {activeTab === 'compare' && (
            <div>
              <div className="mb-8 border border-[#F5F1E8]/10 bg-[#101216] p-6">
                <p className="text-xs uppercase tracking-[0.2em] text-[#C8A96E]">
                  Select up to 3 Developments to Compare
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {projects.map((p) => {
                    const selected = selectedCompareIds.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => toggleCompareId(p.id)}
                        className={`border px-4 py-2 text-xs uppercase tracking-[0.16em] transition-colors ${
                          selected
                            ? 'border-[#C8A96E] bg-[#C8A96E] text-[#101216]'
                            : 'border-[#F5F1E8]/15 text-[#A5A5A5] hover:border-[#C8A96E]/50'
                        }`}
                      >
                        {p.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="overflow-x-auto border border-[#F5F1E8]/12 bg-[#101216]">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#F5F1E8]/10">
                      <th className="w-52 p-6 text-xs uppercase tracking-[0.2em] text-[#C8A96E]">
                        Attribute
                      </th>
                      {comparedProjects.map((p) => (
                        <th key={p.id} className="p-6">
                          <img
                            src={p.heroImage}
                            alt={p.name}
                            className="mb-3 aspect-[16/10] w-full object-cover"
                          />
                          <Link
                            to={`/projects/${p.slug}`}
                            className="font-serif text-2xl font-normal text-[#F5F1E8] hover:text-[#C8A96E]"
                          >
                            {p.name}
                          </Link>
                          <p className="mt-1 text-xs font-normal text-[#A5A5A5]">{p.location}</p>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F1E8]/10 text-xs sm:text-sm">
                    <tr>
                      <td className="p-5 font-medium text-[#A5A5A5]">Status &amp; Progress</td>
                      {comparedProjects.map((p) => (
                        <td key={p.id} className="p-5 uppercase text-[#F5F1E8]">
                          {p.status} ({p.constructionProgress}%)
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-5 font-medium text-[#A5A5A5]">Property Typology</td>
                      {comparedProjects.map((p) => (
                        <td key={p.id} className="p-5 text-[#F5F1E8]">
                          {p.propertyType}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-5 font-medium text-[#A5A5A5]">Indicative Starting Price</td>
                      {comparedProjects.map((p) => (
                        <td key={p.id} className="p-5 font-medium text-[#C8A96E]">
                          {p.priceDisplay}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-5 font-medium text-[#A5A5A5]">Carpet Area Range</td>
                      {comparedProjects.map((p) => (
                        <td key={p.id} className="p-5 font-mono text-[#F5F1E8]">
                          {p.carpetAreaRange}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-5 font-medium text-[#A5A5A5]">Scale (Towers / Units)</td>
                      {comparedProjects.map((p) => (
                        <td key={p.id} className="p-5 text-[#F5F1E8]">
                          {p.numBuildings} Buildings • {p.numUnits} Units
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-5 font-medium text-[#A5A5A5]">Timeline</td>
                      {comparedProjects.map((p) => (
                        <td key={p.id} className="p-5 text-[#F5F1E8]">
                          {p.expectedPossession || p.expectedLaunch || p.completionYear}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-5 font-medium text-[#A5A5A5]">Actions</td>
                      {comparedProjects.map((p) => (
                        <td key={p.id} className="p-5">
                          <Link
                            to={`/projects/${p.slug}`}
                            className="inline-block border border-[#C8A96E] px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-[#C8A96E] hover:bg-[#C8A96E] hover:text-[#101216]"
                          >
                            View Dossier
                          </Link>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>
    </PageShell>
  );
}
