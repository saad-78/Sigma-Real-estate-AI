import React, { memo } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const ChartDisplay = memo(({ chartData, chartType, areas }) => {
  if (!chartData || (Array.isArray(chartData) && chartData.length === 0)) {
    return (
      <div className="chart-container">
        <div className="alert alert-info mb-0">
          <i className="bi bi-info-circle me-2"></i>
          No chart data available for this query.
        </div>
      </div>
    );
  }

  // Custom tooltip styling
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'white',
          padding: '12px 16px',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
        }}>
          <p style={{ margin: '0 0 8px 0', fontWeight: '600', color: '#374151' }}>
            Year: {label}
          </p>
          {payload.map((entry, index) => (
            <p key={index} style={{ margin: '4px 0', color: entry.color }}>
              {entry.name}: {chartType?.includes('price') ? `₹${entry.value}L` : `${entry.value} units`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Render comparison chart (two areas)
  if (chartType?.includes('comparison')) {
    const area1Name = areas?.[0] || 'Area 1';
    const area2Name = areas?.[1] || 'Area 2';
    const metric = chartType.includes('price') ? 'price' : 'demand';
    
    // Merge data from both areas
    const mergedData = {};
    
    Object.entries(chartData).forEach(([areaName, data]) => {
      data.forEach(item => {
        if (!mergedData[item.year]) {
          mergedData[item.year] = { year: item.year };
        }
        mergedData[item.year][areaName] = item[metric];
      });
    });
    
    const finalData = Object.values(mergedData).sort((a, b) => a.year - b.year);

    return (
      <div className="chart-container">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0">
            <i className="bi bi-bar-chart-line text-primary me-2"></i>
            {area1Name} vs {area2Name} - {metric === 'price' ? 'Price' : 'Demand'} Comparison
          </h5>
        </div>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={finalData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="year" 
              stroke="#6b7280"
              style={{ fontSize: '0.875rem' }}
            />
            <YAxis 
              stroke="#6b7280"
              style={{ fontSize: '0.875rem' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="circle"
            />
            <Line 
              type="monotone" 
              dataKey={area1Name} 
              stroke="#2563eb" 
              strokeWidth={3}
              dot={{ r: 5, fill: '#2563eb' }}
              activeDot={{ r: 7 }}
              name={area1Name}
            />
            <Line 
              type="monotone" 
              dataKey={area2Name} 
              stroke="#8b5cf6" 
              strokeWidth={3}
              dot={{ r: 5, fill: '#8b5cf6' }}
              activeDot={{ r: 7 }}
              name={area2Name}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // Single area chart
  const isPriceChart = chartType === 'price';
  const dataKey = isPriceChart ? 'price' : 'demand';
  const chartColor = isPriceChart ? '#2563eb' : '#10b981';

  return (
    <div className="chart-container">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">
          <i className={`bi ${isPriceChart ? 'bi-graph-up' : 'bi-bar-chart-fill'} me-2`} style={{ color: chartColor }}></i>
          {isPriceChart ? 'Price Trend' : 'Demand Trend'} Over Years
        </h5>
      </div>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="year" 
            stroke="#6b7280"
            style={{ fontSize: '0.875rem' }}
          />
          <YAxis 
            stroke="#6b7280"
            style={{ fontSize: '0.875rem' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            wrapperStyle={{ paddingTop: '20px' }}
            iconType="circle"
          />
          <Bar 
            dataKey={dataKey} 
            fill={chartColor}
            radius={[8, 8, 0, 0]}
            name={isPriceChart ? 'Price (₹ Lakhs)' : 'Demand (Units)'}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
});

ChartDisplay.displayName = 'ChartDisplay';

export default ChartDisplay;
