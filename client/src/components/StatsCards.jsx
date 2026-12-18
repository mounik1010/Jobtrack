import {
  Award,
  BriefcaseBusiness,
  CalendarClock,
  XCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { STATUS_BADGE_STYLES } from '../utils/formatters';

const StatsCards = ({ stats, loading }) => {
  const cards = [
    {
      label: 'Total Applications',
      value: stats?.total ?? 0,
      icon: BriefcaseBusiness,
      iconBg: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Interviews',
      value: stats?.interview ?? 0,
      icon: CalendarClock,
      iconBg: 'bg-orange-50 text-orange-600',
    },
    {
      label: 'Offers',
      value: stats?.offer ?? 0,
      icon: Award,
      iconBg: 'bg-green-50 text-green-600',
    },
    {
      label: 'Rejections',
      value: stats?.rejected ?? 0,
      icon: XCircle,
      iconBg: 'bg-red-50 text-red-600',
    },
  ];

  const chartData = stats?.byStatus || [];
  const hasAnyData = (stats?.total ?? 0) > 0;

  return (
    <section aria-label="Application statistics" className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <p className="text-sm font-medium text-slate-500">
                  {card.label}
                </p>
                <p className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900">
                  {loading ? '—' : card.value}
                </p>
              </div>
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-lg ${card.iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {hasAnyData && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-800">
              Pipeline Overview
            </h2>
            <span className="text-xs text-slate-500">
              Distribution by current status
            </span>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <XAxis
                  dataKey="status"
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{
                    borderRadius: '0.5rem',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
                    fontSize: '0.875rem',
                  }}
                />
                <Bar dataKey="count" name="Applications" radius={[6, 6, 0, 0]} maxBarSize={48}>
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={
                        STATUS_BADGE_STYLES[entry.status]?.chart || '#6366f1'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </section>
  );
};

export default StatsCards;
