import pandas as pd
import os
from groq import Groq
from pathlib import Path
from typing import Dict, List, Any

class ExcelProcessor:
    """Elite Excel data handler for real estate analysis"""
    
    def __init__(self, file_path: str):
        """Initialize with Excel file path"""
        self.df = pd.read_excel(file_path)
        # Normalize columns: lowercase, strip spaces
        self.df.columns = self.df.columns.str.strip().str.lower().str.replace(' ', '_')
        
    def filter_by_area(self, area_name: str) -> List[Dict]:
        """Filter data by locality (case-insensitive fuzzy match)"""
        area_clean = area_name.strip().lower()
        mask = self.df['area'].str.lower().str.contains(area_clean, na=False)
        filtered = self.df[mask]
        
        if filtered.empty:
            return []
        
        return filtered.to_dict('records')
    
    def get_price_trend(self, area_name: str) -> List[Dict[str, Any]]:
        """Get year-wise average price trend for charting"""
        filtered = self.df[self.df['area'].str.lower().str.contains(area_name.lower(), na=False)]
        
        if filtered.empty:
            return []
        
        # Group by year, calculate mean price
        trend = filtered.groupby('year')['price'].mean().reset_index()
        trend = trend.sort_values('year')
        
        return [
            {'year': int(row['year']), 'price': round(float(row['price']), 2)}
            for _, row in trend.iterrows()
        ]
    
    def get_demand_trend(self, area_name: str) -> List[Dict[str, Any]]:
        """Get year-wise demand trend"""
        filtered = self.df[self.df['area'].str.lower().str.contains(area_name.lower(), na=False)]
        
        if filtered.empty:
            return []
        
        trend = filtered.groupby('year')['demand'].sum().reset_index()
        trend = trend.sort_values('year')
        
        return [
            {'year': int(row['year']), 'demand': int(row['demand'])}
            for _, row in trend.iterrows()
        ]
    
    def compare_areas(self, area1: str, area2: str, metric: str = 'demand') -> Dict:
        """Compare two areas on demand or price"""
        data1 = self.df[self.df['area'].str.lower().str.contains(area1.lower(), na=False)]
        data2 = self.df[self.df['area'].str.lower().str.contains(area2.lower(), na=False)]
        
        if metric == 'demand':
            trend1 = data1.groupby('year')['demand'].sum().reset_index()
            trend2 = data2.groupby('year')['demand'].sum().reset_index()
        else:
            trend1 = data1.groupby('year')['price'].mean().reset_index()
            trend2 = data2.groupby('year')['price'].mean().reset_index()
        
        return {
            area1: trend1.to_dict('records'),
            area2: trend2.to_dict('records')
        }


class GroqAnalyzer:
    """Groq LLM integration for intelligent real estate summaries"""
    
    def __init__(self):
        api_key = os.getenv('GROQ_API_KEY')
        if not api_key:
            raise ValueError("GROQ_API_KEY not found in environment")
        
        self.client = Groq(api_key=api_key)
        self.model = "llama-3.3-70b-versatile"  # Best free model
    
    def generate_summary(self, query: str, data: List[Dict]) -> str:
        """Generate intelligent summary using Groq Llama 3.3"""
        
        if not data:
            return "No data found for the specified area. Please check the locality name."
        
        # Prepare context from data
        data_summary = self._prepare_data_context(data)
        
        prompt = f"""You are a real estate market analyst. Analyze the following data and provide a concise, insightful summary in 3-4 sentences.

User Query: {query}

Data Summary:
{data_summary}

Provide:
1. Key price trends (increasing/decreasing/stable)
2. Demand patterns
3. Notable insights or recommendations

Keep it professional and actionable."""

        try:
            completion = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are an expert real estate analyst providing data-driven insights."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=300
            )
            
            return completion.choices[0].message.content.strip()
        
        except Exception as e:
            return f"Analysis error: {str(e)}. Showing raw data instead."
    
    def _prepare_data_context(self, data: List[Dict]) -> str:
        """Convert data list to readable context for LLM"""
        if not data:
            return "No data available"
        
        df = pd.DataFrame(data)
        
        context = []
        context.append(f"Total properties: {len(df)}")
        
        if 'price' in df.columns:
            context.append(f"Price range: ₹{df['price'].min():.2f}L - ₹{df['price'].max():.2f}L")
            context.append(f"Average price: ₹{df['price'].mean():.2f}L")
        
        if 'demand' in df.columns:
            context.append(f"Total demand: {df['demand'].sum()} units")
        
        if 'year' in df.columns:
            context.append(f"Data spans: {df['year'].min()} - {df['year'].max()}")
        
        return "\n".join(context)
