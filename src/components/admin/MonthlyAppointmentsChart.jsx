import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const COLORS = {
  completed: '#10b981',
  ongoing: '#3b82f6',
  cancelled: '#f43f5e',
}

function pickNumber(row, keys) {
  for (const key of keys) {
    const value = row?.[key]
    if (value !== undefined && value !== null && value !== '') {
      const parsed = Number(value)
      if (!Number.isNaN(parsed)) return parsed
    }
  }
  return 0
}

function normalizeTrends(rows) {
  return (Array.isArray(rows) ? rows : []).map((row) => ({
    month: row?.month ?? row?.Month ?? row?.label ?? row?.period ?? '',
    completed: pickNumber(row, [
      'completed',
      'Completed',
      'completedAppointments',
    ]),
    ongoing: pickNumber(row, [
      'ongoing',
      'Ongoing',
      'inProgress',
      'inProgressAppointments',
      'scheduled',
      'upcoming',
    ]),
    cancelled: pickNumber(row, [
      'cancelled',
      'canceled',
      'Cancelled',
      'Canceled',
      'cancelledAppointments',
    ]),
  }))
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-lg">
      <p className="text-xs font-bold text-slate-900">{label}</p>
      <ul className="mt-1 space-y-0.5">
        {payload.map((entry) => (
          <li
            key={entry.dataKey}
            className="flex items-center gap-2 text-xs text-slate-600"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
              aria-hidden="true"
            />
            <span className="capitalize">{entry.name}</span>
            <span className="ml-auto font-bold text-slate-900">
              {entry.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function MonthlyAppointmentsChart({ data }) {
  const rows = normalizeTrends(data)

  if (!rows.length) {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 text-center">
        <p className="text-sm font-bold text-slate-700">No trend data yet</p>
        <p className="text-xs text-slate-500">
          Monthly appointment activity will appear here once available.
        </p>
      </div>
    )
  }

  return (
    <div className="mt-4 h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} barGap={4} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: '#64748b', fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: '#e2e8f0' }}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: '#64748b', fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            cursor={{ fill: 'rgba(148, 163, 184, 0.12)' }}
            content={<ChartTooltip />}
          />
          <Legend
            wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
            iconType="circle"
            iconSize={8}
          />
          <Bar
            dataKey="completed"
            name="Completed"
            fill={COLORS.completed}
            radius={[4, 4, 0, 0]}
            maxBarSize={28}
          />
          <Bar
            dataKey="ongoing"
            name="Ongoing"
            fill={COLORS.ongoing}
            radius={[4, 4, 0, 0]}
            maxBarSize={28}
          />
          <Bar
            dataKey="cancelled"
            name="Cancelled"
            fill={COLORS.cancelled}
            radius={[4, 4, 0, 0]}
            maxBarSize={28}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default MonthlyAppointmentsChart
