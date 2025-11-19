from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .utils import ExcelProcessor, GroqAnalyzer
from pathlib import Path
import re

# Initialize processors (assuming preloaded Excel file)
DATA_PATH = Path(__file__).parent / 'data' / 'real_estate_data.xlsx'

@api_view(['POST'])
def analyze_query(request):
    """
    Main API endpoint: Accepts user query, returns summary + chart data + table
    
    Expected JSON: {"query": "Analyze Wakad"}
    Returns: {
        "summary": "AI-generated text",
        "chartData": [{year: 2020, price: 50.5}, ...],
        "tableData": [{area: "Wakad", year: 2020, ...}],
        "chartType": "price" or "demand" or "comparison"
    }
    """
    
    query = request.data.get('query', '').strip()
    
    if not query:
        return Response(
            {"error": "Query parameter is required"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Check if Excel file exists
    if not DATA_PATH.exists():
        return Response(
            {"error": "Data file not found. Please upload real_estate_data.xlsx to api/data/"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
    
    try:
        processor = ExcelProcessor(str(DATA_PATH))
        groq = GroqAnalyzer()
        
        # Parse query intent
        query_lower = query.lower()
        
        # Detect comparison queries
        if 'compare' in query_lower or ' vs ' in query_lower or ' and ' in query_lower:
            areas = extract_areas(query)
            if len(areas) >= 2:
                return handle_comparison(processor, groq, areas, query)
        
        # Single area analysis
        area = extract_area(query)
        if not area:
            return Response(
                {"error": "Could not identify area name in query. Try: 'Analyze Wakad' or 'Show price trend for Aundh'"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get filtered data
        table_data = processor.filter_by_area(area)
        
        if not table_data:
            return Response(
                {"error": f"No data found for '{area}'. Check spelling or try another locality."},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Determine chart type (price or demand)
        if 'demand' in query_lower:
            chart_data = processor.get_demand_trend(area)
            chart_type = 'demand'
        else:
            chart_data = processor.get_price_trend(area)
            chart_type = 'price'
        
        # Generate AI summary
        summary = groq.generate_summary(query, table_data)
        
        return Response({
            "summary": summary,
            "chartData": chart_data,
            "tableData": table_data[:20],  # Limit to 20 rows for display
            "chartType": chart_type,
            "area": area
        })
    
    except Exception as e:
        return Response(
            {"error": f"Processing error: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


def extract_area(query: str) -> str:
    """Extract area name from query using simple heuristics"""
    # Remove common words
    stopwords = ['analyze', 'analysis', 'of', 'show', 'give', 'me', 'for', 'in', 'the', 
                 'price', 'demand', 'trend', 'growth', 'data', 'about']
    
    words = query.split()
    area_words = [w for w in words if w.lower() not in stopwords]
    
    return ' '.join(area_words).strip()


def extract_areas(query: str) -> list:
    """Extract multiple area names for comparison"""
    # Split on 'and', 'vs', 'compare'
    parts = re.split(r'\band\b|\bvs\b|\bcompare\b', query, flags=re.IGNORECASE)
    
    areas = []
    for part in parts:
        area = extract_area(part)
        if area:
            areas.append(area)
    
    return areas[:2]  # Max 2 areas


def handle_comparison(processor, groq, areas, query):
    """Handle comparison between two areas"""
    area1, area2 = areas[0], areas[1]
    
    metric = 'demand' if 'demand' in query.lower() else 'price'
    comparison_data = processor.compare_areas(area1, area2, metric)
    
    # Get table data for both
    table1 = processor.filter_by_area(area1)
    table2 = processor.filter_by_area(area2)
    
    # Generate summary
    summary = groq.generate_summary(query, table1 + table2)
    
    return Response({
        "summary": summary,
        "chartData": comparison_data,
        "tableData": table1[:10] + table2[:10],
        "chartType": f"comparison_{metric}",
        "areas": [area1, area2]
    })
