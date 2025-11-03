"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

interface WineChartData {
  name: string;
  value: number;
  [key: string]: string | number;
}

interface AnalyticsChartsProps {
  winesByType: WineChartData[];
  winesByColor: WineChartData[];
  winesOverTime: WineChartData[];
  avgAlcoholByType: WineChartData[];
  winesByCountry: WineChartData[];
}

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff7300", "#8dd1e1"];

export function AnalyticsCharts({
  winesByType,
  winesByColor,
  winesOverTime,
  avgAlcoholByType,
  winesByCountry,
}: AnalyticsChartsProps) {
  // Render first available chart (component is reused for different chart types)
  if (winesByType.length > 0) {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={winesByType}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) =>
              `${name} ${((percent as number) * 100).toFixed(0)}%`
            }
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {winesByType.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  if (winesByColor.length > 0) {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={winesByColor}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="value" fill="#8884d8" />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  if (winesOverTime.length > 0) {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={winesOverTime}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#8884d8"
            strokeWidth={2}
            name="Vinos"
          />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  if (avgAlcoholByType.length > 0) {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={avgAlcoholByType}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip
            formatter={(value) =>
              `${typeof value === "number" ? value.toFixed(1) : value}%`
            }
          />
          <Legend />
          <Bar dataKey="value" fill="#82ca9d" name="Alcohol %" />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  if (winesByCountry.length > 0) {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={winesByCountry}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="value" fill="#ffc658" />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  return null;
}
