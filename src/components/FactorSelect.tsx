/** Look at a list by one factor only, without changing your saved priorities. */
import infoData from '../data/institute_info.json';
import { CRITERIA, DEFAULT_ORDER, hasData, type Criterion, type InstituteInfo } from '../lib/ranking';
import { useSaved } from '../lib/storage';

interface Props {
  value: Criterion | '';
  quizBranches: string[];
  onChange: (value: Criterion | '') => void;
  all: string;
}

export default function FactorSelect({ value, quizBranches, onChange, all }: Props) {
  const { saved } = useSaved();
  return (
    <label className="block max-w-sm text-sm font-semibold">
      View by
      <select className="font-normal" value={value} onChange={(e) => onChange(e.target.value as Criterion | '')}>
        <option value="">{all}</option>
        {DEFAULT_ORDER.map((c) => {
          const usable = hasData(c, infoData as Record<string, InstituteInfo>, quizBranches, saved);
          return (
            <option key={c} value={c} disabled={!usable}>
              Only {CRITERIA[c].title}{usable ? '' : ' (no data yet)'}
            </option>
          );
        })}
      </select>
    </label>
  );
}
