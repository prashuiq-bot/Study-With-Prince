import React, { useState } from 'react';
import { ArrowDown, Info } from 'lucide-react';
import type { DiagramKind, FlowchartStep } from '../shared/handwrittenAndTipsData.ts';

function HeartSchematic({ onSelect, activeIdx }: { onSelect: (i: number) => void; activeIdx: number }) {
  const callouts = [
    'Right Atrium (RA): receives deoxygenated blood from SVC & IVC.',
    'Right Ventricle (RV): pumps blood via pulmonary valve to lungs.',
    'Left Atrium (LA): receives oxygen-rich blood from 4 pulmonary veins.',
    'Left Ventricle (LV): thickest wall; pumps to aorta for systemic flow.',
  ];
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 360 220" className="w-full h-auto max-h-60 mx-auto" role="img" aria-label="Human heart 4-chamber diagram">
        <rect x="0" y="0" width="360" height="220" rx="16" fill="currentColor" className="text-[#F4F8FE] dark:text-[#102542]" />
        {/* Vessels */}
        <path d="M126 18 V70" stroke="#1565C0" strokeWidth="14" strokeLinecap="round" />
        <path d="M204 20 V68" stroke="#B91C1C" strokeWidth="14" strokeLinecap="round" />
        <path d="M158 70 Q158 26 244 26" stroke="#1D4ED8" strokeWidth="11" fill="none" strokeLinecap="round" />
        {/* RA */}
        <g onClick={() => onSelect(0)} className="cursor-pointer">
          <rect
            x="92"
            y="68"
            width="80"
            height="58"
            rx="22"
            fill={activeIdx === 0 ? '#1565C0' : '#BFDBFE'}
            stroke="#0D2B52"
            strokeWidth="2.5"
          />
          <text x="132" y="95" textAnchor="middle" fontSize="13" fontWeight="700" fill={activeIdx === 0 ? '#FFFFFF' : '#0D2B52'}>
            RA
          </text>
          <text x="132" y="111" textAnchor="middle" fontSize="9.5" fill={activeIdx === 0 ? '#DBEAFE' : '#1E3A5F'}>
            Deoxy.
          </text>
        </g>
        {/* RV */}
        <g onClick={() => onSelect(1)} className="cursor-pointer">
          <path
            d="M94 130 H172 V190 Q172 204 150 202 Q102 196 94 158 Z"
            fill={activeIdx === 1 ? '#1D4ED8' : '#93C5FD'}
            stroke="#0D2B52"
            strokeWidth="2.5"
          />
          <text x="134" y="162" textAnchor="middle" fontSize="13" fontWeight="700" fill={activeIdx === 1 ? '#FFFFFF' : '#0D2B52'}>
            RV
          </text>
          <text x="134" y="177" textAnchor="middle" fontSize="9.5" fill={activeIdx === 1 ? '#DBEAFE' : '#1E3A5F'}>
            To Lungs
          </text>
        </g>
        {/* LA */}
        <g onClick={() => onSelect(2)} className="cursor-pointer">
          <rect
            x="182"
            y="68"
            width="80"
            height="58"
            rx="22"
            fill={activeIdx === 2 ? '#B91C1C' : '#FECACA'}
            stroke="#7F1D1D"
            strokeWidth="2.5"
          />
          <text x="222" y="95" textAnchor="middle" fontSize="13" fontWeight="700" fill={activeIdx === 2 ? '#FFFFFF' : '#7F1D1D'}>
            LA
          </text>
          <text x="222" y="111" textAnchor="middle" fontSize="9.5" fill={activeIdx === 2 ? '#FEE2E2' : '#991B1B'}>
            Oxy.
          </text>
        </g>
        {/* LV */}
        <g onClick={() => onSelect(3)} className="cursor-pointer">
          <path
            d="M182 130 H262 Q256 178 210 202 Q182 208 182 190 Z"
            fill={activeIdx === 3 ? '#991B1B' : '#FCA5A5'}
            stroke="#7F1D1D"
            strokeWidth="3.5"
          />
          <text x="218" y="162" textAnchor="middle" fontSize="13" fontWeight="700" fill={activeIdx === 3 ? '#FFFFFF' : '#7F1D1D'}>
            LV
          </text>
          <text x="218" y="177" textAnchor="middle" fontSize="9.5" fill={activeIdx === 3 ? '#FEE2E2' : '#7F1D1B'}>
            To Aorta
          </text>
        </g>
        {/* Labels */}
        <text x="80" y="34" fontSize="10" fontWeight="600" fill="#1565C0">SVC / IVC</text>
        <text x="248" y="30" fontSize="10" fontWeight="600" fill="#1D4ED8">Pulm. Art.</text>
        <text x="216" y="18" fontSize="10" fontWeight="600" fill="#B91C1C">Aorta</text>
        <text x="176" y="128" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0D2B52">Septum</text>
        {/* Flow legend */}
        <circle cx="24" cy="196" r="5" fill="#93C5FD" stroke="#0D2B52" strokeWidth="1" />
        <text x="34" y="200" fontSize="9" fill="#475569">Low O₂</text>
        <circle cx="286" cy="196" r="5" fill="#FCA5A5" stroke="#7F1D1D" strokeWidth="1" />
        <text x="296" y="200" fontSize="9" fill="#475569">O₂ Rich</text>
      </svg>
      <p className="text-xs text-[#0D2B52] dark:text-blue-100/90 flex items-start gap-2 rounded-xl bg-[#EAF3FF] dark:bg-[#132B4C] px-3 py-2.5">
        <Info className="w-4 h-4 text-[#1565C0] dark:text-[#42A5F5] shrink-0 mt-0.5" />
        <span>
          <strong className="font-semibold">Tap a chamber:</strong> {callouts[activeIdx] || callouts[0]}
        </span>
      </p>
    </div>
  );
}

function NephronSchematic({ onSelect, activeIdx }: { onSelect: (i: number) => void; activeIdx: number }) {
  const details = [
    'Glomerulus & Bowman’s Capsule: filters ~125 mL/min plasma (GFR).',
    'PCT: reabsorbs 65–70% water, 100% glucose & amino acids.',
    'Loop of Henle: builds medullary gradient to concentrate urine.',
    'DCT & Collecting Duct: fine-tunes Na⁺, K⁺, water via ADH & Aldosterone.',
  ];
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 360 190" className="w-full h-auto max-h-56 mx-auto" role="img" aria-label="Nephron structure schematic">
        <rect x="0" y="0" width="360" height="190" rx="16" fill="currentColor" className="text-[#F4F8FE] dark:text-[#102542]" />
        {/* Tubule path */}
        <path d="M88 64 C118 42, 134 42, 150 64 L156 146 Q172 174 188 146 L194 64 C216 44, 240 46, 266 64 L298 64 V166" fill="none" stroke="#1565C0" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M88 64 C118 42, 134 42, 150 64 L156 146 Q172 174 188 146 L194 64 C216 44, 240 46, 266 64 L298 64 V166" fill="none" stroke="#DBEAFE" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Glomerulus */}
        <g onClick={() => onSelect(0)} className="cursor-pointer">
          <circle cx="64" cy="64" r="24" fill={activeIdx === 0 ? '#B91C1C' : '#FECACA'} stroke="#7F1D1D" strokeWidth="2.5" />
          <text x="64" y="61" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={activeIdx === 0 ? '#FFF' : '#7F1D1D'}>Glom.</text>
          <text x="64" y="73" textAnchor="middle" fontSize="8" fill={activeIdx === 0 ? '#FEE2E2' : '#991B1B'}>Filter</text>
        </g>

        {/* PCT */}
        <g onClick={() => onSelect(1)} className="cursor-pointer">
          <rect x="106" y="24" width="52" height="24" rx="8" fill={activeIdx === 1 ? '#0F766E' : '#CCFBF1'} stroke="#0F766E" strokeWidth="1.5" />
          <text x="132" y="39" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={activeIdx === 1 ? '#FFF' : '#0F766E'}>PCT</text>
        </g>

        {/* Loop of Henle */}
        <g onClick={() => onSelect(2)} className="cursor-pointer">
          <rect x="134" y="138" width="76" height="26" rx="8" fill={activeIdx === 2 ? '#B45309' : '#FEF3C7'} stroke="#B45309" strokeWidth="1.5" />
          <text x="172" y="154" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={activeIdx === 2 ? '#FFF' : '#92400E'}>Loop of Henle</text>
        </g>

        {/* DCT & Collecting */}
        <g onClick={() => onSelect(3)} className="cursor-pointer">
          <rect x="218" y="24" width="98" height="24" rx="8" fill={activeIdx === 3 ? '#1565C0' : '#DBEAFE'} stroke="#1565C0" strokeWidth="1.5" />
          <text x="267" y="39" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={activeIdx === 3 ? '#FFF' : '#1E3A5F'}>DCT &amp; Duct</text>
        </g>

        <text x="298" y="180" textAnchor="middle" fontSize="9" fontWeight="600" fill="#0D2B52">→ Urine</text>
      </svg>
      <p className="text-xs text-[#0D2B52] dark:text-blue-100/90 flex items-start gap-2 rounded-xl bg-[#EAF3FF] dark:bg-[#132B4C] px-3 py-2.5">
        <Info className="w-4 h-4 text-[#1565C0] dark:text-[#42A5F5] shrink-0 mt-0.5" />
        <span>
          <strong className="font-semibold">Tap a zone:</strong> {details[activeIdx] || details[0]}
        </span>
      </p>
    </div>
  );
}

function AdpieCycleSchematic({ onSelect, activeIdx }: { onSelect: (i: number) => void; activeIdx: number }) {
  const nodes = [
    { x: 180, y: 38, letter: 'A', name: 'Assess', color: '#1565C0', detail: 'Gather subjective symptoms & objective vital signs.' },
    { x: 288, y: 92, letter: 'D', name: 'Diagnose', color: '#0F766E', detail: 'Write PES nursing diagnosis using ABC priority.' },
    { x: 248, y: 174, letter: 'P', name: 'Plan', color: '#B45309', detail: 'Set measurable SMART patient goals.' },
    { x: 112, y: 174, letter: 'I', name: 'Implement', color: '#9F1239', detail: 'Deliver safe independent & collaborative care.' },
    { x: 72, y: 92, letter: 'E', name: 'Evaluate', color: '#1D4ED8', detail: 'Compare outcome vs goal; revise plan as needed.' },
  ];
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 360 210" className="w-full h-auto max-h-56 mx-auto" role="img" aria-label="ADPIE Nursing Process cyclic diagram">
        <rect x="0" y="0" width="360" height="210" rx="16" fill="currentColor" className="text-[#F4F8FE] dark:text-[#102542]" />
        <ellipse cx="180" cy="116" rx="108" ry="70" fill="none" stroke="#93C5FD" strokeWidth="3" strokeDasharray="7 6" />
        <text x="180" y="114" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0D2B52">ADPIE</text>
        <text x="180" y="130" textAnchor="middle" fontSize="9.5" fill="#475569">Continuous Loop</text>
        {nodes.map((n, i) => (
          <g key={n.letter} onClick={() => onSelect(i)} className="cursor-pointer">
            <circle cx={n.x} cy={n.y} r={activeIdx === i ? 26 : 22} fill={n.color} opacity={activeIdx === i ? 1 : 0.85} stroke="#FFFFFF" strokeWidth="2.5" />
            <text x={n.x} y={n.y - 2} textAnchor="middle" fontSize="12" fontWeight="800" fill="#FFFFFF">{n.letter}</text>
            <text x={n.x} y={n.y + 11} textAnchor="middle" fontSize="8" fill="#EFF6FF">{n.name}</text>
          </g>
        ))}
      </svg>
      <p className="text-xs text-[#0D2B52] dark:text-blue-100/90 flex items-start gap-2 rounded-xl bg-[#EAF3FF] dark:bg-[#132B4C] px-3 py-2.5">
        <Info className="w-4 h-4 text-[#1565C0] dark:text-[#42A5F5] shrink-0 mt-0.5" />
        <span>
          <strong className="font-semibold">{nodes[activeIdx]?.name || 'Assess'}:</strong> {(nodes[activeIdx] || nodes[0]).detail}
        </span>
      </p>
    </div>
  );
}

function InfectionChainSchematic({ onSelect, activeIdx }: { onSelect: (i: number) => void; activeIdx: number }) {
  const links = [
    { x: 180, y: 34, label: 'Agent', breakTip: 'Break with sterilization, disinfection & targeted antimicrobials.' },
    { x: 288, y: 74, label: 'Reservoir', breakTip: 'Break with clean environment, hand hygiene & dry linens.' },
    { x: 288, y: 144, label: 'Exit Portal', breakTip: 'Break with cough etiquette, sealed drains & sharps safety.' },
    { x: 180, y: 182, label: 'Transmission', breakTip: 'Break with WHO 5 moments hand hygiene & correct PPE.' },
    { x: 72, y: 144, label: 'Entry Portal', breakTip: 'Break with aseptic technique & intact skin/catheter care.' },
    { x: 72, y: 74, label: 'Host', breakTip: 'Break with vaccines, nutrition & diabetes control.' },
  ];
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 360 216" className="w-full h-auto max-h-56 mx-auto" role="img" aria-label="Six links of the chain of infection">
        <rect x="0" y="0" width="360" height="216" rx="16" fill="currentColor" className="text-[#F4F8FE] dark:text-[#102542]" />
        <polygon points="180,34 288,74 288,144 180,182 72,144 72,74" fill="none" stroke="#9F1239" strokeWidth="2.5" strokeDasharray="6 5" />
        <text x="180" y="106" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0D2B52">Break Any Link</text>
        <text x="180" y="122" textAnchor="middle" fontSize="9.5" fill="#9F1239">Stop Infection</text>
        {links.map((lk, i) => (
          <g key={lk.label} onClick={() => onSelect(i)} className="cursor-pointer">
            <rect
              x={lk.x - 42}
              y={lk.y - 16}
              width="84"
              height="32"
              rx="10"
              fill={activeIdx === i ? '#9F1239' : '#FFFFFF'}
              stroke="#9F1239"
              strokeWidth="2"
            />
            <text x={lk.x} y={lk.y + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill={activeIdx === i ? '#FFFFFF' : '#881337'}>
              {i + 1}. {lk.label}
            </text>
          </g>
        ))}
      </svg>
      <p className="text-xs text-[#0D2B52] dark:text-blue-100/90 flex items-start gap-2 rounded-xl bg-[#EAF3FF] dark:bg-[#132B4C] px-3 py-2.5">
        <Info className="w-4 h-4 text-[#1565C0] dark:text-[#42A5F5] shrink-0 mt-0.5" />
        <span>
          <strong className="font-semibold">{links[activeIdx]?.label || 'Agent'}:</strong> {(links[activeIdx] || links[0]).breakTip}
        </span>
      </p>
    </div>
  );
}

function HorizontalNodesSchematic({
  items,
  activeIdx,
  onSelect,
  title,
}: {
  items: Array<{ code: string; label: string; color: string; detail: string }>;
  activeIdx: number;
  onSelect: (i: number) => void;
  title: string;
}) {
  const step = 304 / items.length;
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 360 140" className="w-full h-auto max-h-44 mx-auto" role="img" aria-label={title}>
        <rect x="0" y="0" width="360" height="140" rx="16" fill="currentColor" className="text-[#F4F8FE] dark:text-[#102542]" />
        <text x="180" y="24" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0D2B52">{title}</text>
        {items.map((it, idx) => {
          const cx = 28 + step * idx + step / 2;
          const active = idx === activeIdx;
          return (
            <g key={it.code} onClick={() => onSelect(idx)} className="cursor-pointer">
              {idx < items.length - 1 && (
                <line x1={cx + 24} y1="74" x2={cx + step - 24} y2="74" stroke="#64748B" strokeWidth="2" />
              )}
              <rect
                x={cx - 28}
                y="46"
                width="56"
                height="56"
                rx="14"
                fill={active ? it.color : '#FFFFFF'}
                stroke={it.color}
                strokeWidth="2.5"
              />
              <text x={cx} y="71" textAnchor="middle" fontSize="12" fontWeight="800" fill={active ? '#FFFFFF' : it.color}>
                {it.code}
              </text>
              <text x={cx} y="88" textAnchor="middle" fontSize="8" fontWeight="600" fill={active ? '#EFF6FF' : '#334155'}>
                {it.label}
              </text>
            </g>
          );
        })}
        <text x="180" y="124" textAnchor="middle" fontSize="9" fill="#64748B">Tap any box above to inspect clinical detail</text>
      </svg>
      <p className="text-xs text-[#0D2B52] dark:text-blue-100/90 flex items-start gap-2 rounded-xl bg-[#EAF3FF] dark:bg-[#132B4C] px-3 py-2.5">
        <Info className="w-4 h-4 text-[#1565C0] dark:text-[#42A5F5] shrink-0 mt-0.5" />
        <span>
          <strong className="font-semibold">{items[activeIdx]?.code}:</strong> {(items[activeIdx] || items[0]).detail}
        </span>
      </p>
    </div>
  );
}

export function HandwrittenDiagram({ kind }: { kind: DiagramKind }) {
  const [activeIdx, setActiveIdx] = useState(0);

  if (kind === 'cardiac-cycle') return <HeartSchematic activeIdx={activeIdx} onSelect={setActiveIdx} />;
  if (kind === 'nephron') return <NephronSchematic activeIdx={activeIdx} onSelect={setActiveIdx} />;
  if (kind === 'adpie') return <AdpieCycleSchematic activeIdx={activeIdx} onSelect={setActiveIdx} />;
  if (kind === 'infection-chain') return <InfectionChainSchematic activeIdx={activeIdx} onSelect={setActiveIdx} />;

  if (kind === 'adme') {
    return (
      <HorizontalNodesSchematic
        title="Pharmacokinetics (ADME) Pathway"
        activeIdx={activeIdx}
        onSelect={setActiveIdx}
        items={[
          { code: 'A', label: 'Absorb', color: '#1565C0', detail: 'Drug enters blood from GI tract, IM, SC or IV (100%).' },
          { code: 'D', label: 'Distribute', color: '#0F766E', detail: 'Bound to albumin; travels to target organ receptors.' },
          { code: 'M', label: 'Metabolize', color: '#B45309', detail: 'Liver CYP450 converts drug to water-soluble form.' },
          { code: 'E', label: 'Excrete', color: '#9F1239', detail: 'Removed mainly via kidneys in urine (check eGFR).' },
        ]}
      />
    );
  }

  if (kind === 'shock-triage') {
    return (
      <HorizontalNodesSchematic
        title="4 Major Shock Classifications"
        activeIdx={activeIdx}
        onSelect={setActiveIdx}
        items={[
          { code: 'HYP', label: 'Low Vol.', color: '#1565C0', detail: 'Hemorrhage, burns, dehydration → IV crystalloids / blood.' },
          { code: 'CAR', label: 'Pump Fail', color: '#9F1239', detail: 'MI, arrhythmia → Oxygen, cautious fluids, inotropes.' },
          { code: 'DIS', label: 'Dilated', color: '#B45309', detail: 'Sepsis (antibiotics), Anaphylaxis (IM Epinephrine).' },
          { code: 'OBS', label: 'Blocked', color: '#0F766E', detail: 'Tamponade, tension pneumo, PE → relieve obstruction.' },
        ]}
      />
    );
  }

  if (kind === 'anc-timeline') {
    return (
      <HorizontalNodesSchematic
        title="Focused 4-Visit ANC Schedule"
        activeIdx={activeIdx}
        onSelect={setActiveIdx}
        items={[
          { code: 'V1', label: '<12 wks', color: '#1565C0', detail: 'Confirm pregnancy, Hb, HIV, VDRL, blood group & Td-1.' },
          { code: 'V2', label: '14–26w', color: '#0F766E', detail: 'Start IFA + Calcium separately, Td-2 & anomaly scan.' },
          { code: 'V3', label: '28–34w', color: '#B45309', detail: 'Fundal height, fetal heart rate, BP & GDM test.' },
          { code: 'V4', label: '36–40w', color: '#9F1239', detail: 'Presentation check, birth plan & danger-sign review.' },
        ]}
      />
    );
  }

  return (
    <HorizontalNodesSchematic
      title="India UIP Immunization Milestones"
      activeIdx={activeIdx}
      onSelect={setActiveIdx}
      items={[
        { code: '0', label: 'Birth', color: '#1565C0', detail: 'BCG (ID), OPV-0 (Oral), Hepatitis-B birth dose (IM).' },
        { code: '6–14', label: 'Weeks', color: '#0F766E', detail: 'Pentavalent 1-2-3, OPV 1-2-3, Rota, fIPV & PCV.' },
        { code: '9m', label: 'Months', color: '#B45309', detail: 'MR-1 (SC right arm), Vit A 1L IU, JE-1 & PCV booster.' },
        { code: '16m+', label: 'Boosters', color: '#9F1239', detail: 'DPT-B1/B2, OPV-B, MR-2, JE-2 & Td at 10 & 16 yrs.' },
      ]}
    />
  );
}

const TONE_CLASSES: Record<FlowchartStep['tone'], string> = {
  blue: 'bg-[#EAF3FF] dark:bg-[#132B4C] border-[#1565C0]/45 text-[#0D2B52] dark:text-[#DBEAFE]',
  teal: 'bg-teal-50 dark:bg-teal-950/50 border-teal-600/40 text-teal-950 dark:text-teal-100',
  amber: 'bg-amber-50 dark:bg-amber-950/50 border-amber-600/40 text-amber-950 dark:text-amber-100',
  rose: 'bg-rose-50 dark:bg-rose-950/50 border-rose-600/40 text-rose-950 dark:text-rose-100',
};

export function VerticalFlowchart({
  title,
  steps,
}: {
  title: string;
  steps: FlowchartStep[];
}) {
  return (
    <div className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-4 sm:p-5">
      <h3 className="font-display text-sm sm:text-base font-bold text-[#0D2B52] dark:text-white mb-4">
        {title}
      </h3>
      <div className="flex flex-col items-stretch">
        {steps.map((step, idx) => (
          <React.Fragment key={step.label}>
            <div className={`rounded-xl border px-4 py-3 ${TONE_CLASSES[step.tone]}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-bold">
                  {idx + 1}. {step.label}
                </span>
              </div>
              <p className="text-xs opacity-85 mt-0.5 leading-relaxed">{step.detail}</p>
            </div>
            {idx < steps.length - 1 && (
              <div className="flex justify-center py-1 text-[#1565C0] dark:text-[#42A5F5]" aria-hidden="true">
                <ArrowDown className="w-4 h-4" />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
