from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from models import Pet, HealthLog, User
import pandas as pd
import json
from collections import defaultdict

class AnalyticsService:
    @staticmethod
    def get_health_trends(db: Session, pet_id: str, period: str = "month") -> Dict[str, Any]:
        """Get health trends for a specific pet over a given period."""
        # Calculate date range based on period
        end_date = datetime.utcnow()
        if period == "week":
            start_date = end_date - timedelta(days=7)
        elif period == "month":
            start_date = end_date - timedelta(days=30)
        elif period == "year":
            start_date = end_date - timedelta(days=365)
        else:
            start_date = end_date - timedelta(days=30)  # Default to month
        
        # Get health logs for the period
        health_logs = db.query(HealthLog).filter(
            and_(
                HealthLog.pet_id == pet_id,
                HealthLog.log_date >= start_date,
                HealthLog.log_date <= end_date
            )
        ).order_by(HealthLog.log_date.asc()).all()
        
        # Group logs by type
        trends_by_type = defaultdict(list)
        for log in health_logs:
            trends_by_type[log.log_type].append({
                "date": log.log_date.isoformat(),
                "description": log.description,
                "value": log.value,
                "unit": log.unit
            })
        
        # Calculate statistics
        statistics = AnalyticsService._calculate_statistics(health_logs, period)
        
        # Generate chart data
        charts = AnalyticsService._generate_chart_data(health_logs, period)
        
        return {
            "trends": dict(trends_by_type),
            "statistics": statistics,
            "charts": charts,
            "period": period,
            "date_range": {
                "start": start_date.isoformat(),
                "end": end_date.isoformat()
            }
        }
    
    @staticmethod
    def get_dashboard_stats(db: Session, user_id: str) -> Dict[str, Any]:
        """Get dashboard statistics for a user."""
        # Get user's pets
        pets = db.query(Pet).filter(Pet.user_id == user_id).all()
        total_pets = len(pets)
        
        if total_pets == 0:
            return {
                "total_pets": 0,
                "total_health_logs": 0,
                "recent_activities": 0,
                "health_alerts": 0,
                "trends": {
                    "recent_logs": [],
                    "health_score": 0,
                    "alerts": []
                }
            }
        
        # Get recent health logs (last 7 days)
        seven_days_ago = datetime.utcnow() - timedelta(days=7)
        recent_logs = db.query(HealthLog).join(Pet).filter(
            and_(
                Pet.user_id == user_id,
                HealthLog.log_date >= seven_days_ago
            )
        ).order_by(HealthLog.log_date.desc()).limit(10).all()
        
        recent_logs_data = []
        for log in recent_logs:
            recent_logs_data.append({
                "id": log.id,
                "pet_name": log.pet.name,
                "log_type": log.log_type,
                "description": log.description,
                "date": log.log_date.isoformat()
            })
        
        # Calculate overall health score
        health_score = AnalyticsService._calculate_health_score(db, pets)
        
        # Generate alerts
        alerts = AnalyticsService._generate_alerts(db, pets)
        
        return {
            "total_pets": total_pets,
            "total_health_logs": len(recent_logs),
            "recent_activities": len(recent_logs_data),
            "health_alerts": len(alerts),
            "trends": {
                "recent_logs": recent_logs_data,
                "health_score": health_score,
                "alerts": alerts
            }
        }
    
    @staticmethod
    def _calculate_statistics(health_logs: List[HealthLog], period: str) -> Dict[str, Any]:
        """Calculate statistics from health logs."""
        if not health_logs:
            return {}
        
        # Convert to DataFrame for easier analysis
        data = []
        for log in health_logs:
            data.append({
                "log_type": log.log_type,
                "date": log.log_date,
                "value": log.value,
                "description": log.description
            })
        
        df = pd.DataFrame(data)
        
        statistics = {
            "total_logs": len(health_logs),
            "logs_by_type": df["log_type"].value_counts().to_dict(),
            "most_common_type": df["log_type"].mode().iloc[0] if not df.empty else None
        }
        
        # Calculate numeric statistics for logs with values
        numeric_logs = df[df["value"].notna()]
        if not numeric_logs.empty:
            statistics["numeric_stats"] = {
                "average_value": float(numeric_logs["value"].mean()),
                "min_value": float(numeric_logs["value"].min()),
                "max_value": float(numeric_logs["value"].max())
            }
        
        return statistics
    
    @staticmethod
    def _generate_chart_data(health_logs: List[HealthLog], period: str) -> Dict[str, Any]:
        """Generate chart data for visualization."""
        if not health_logs:
            return {}
        
        # Group logs by date and type for time series
        daily_counts = defaultdict(lambda: defaultdict(int))
        
        for log in health_logs:
            date_key = log.log_date.strftime("%Y-%m-%d")
            daily_counts[date_key][log.log_type] += 1
        
        # Prepare time series data
        dates = sorted(daily_counts.keys())
        log_types = set()
        for day_data in daily_counts.values():
            log_types.update(day_data.keys())
        
        time_series = {
            "labels": dates,
            "datasets": []
        }
        
        for log_type in log_types:
            data_points = [daily_counts[date][log_type] for date in dates]
            time_series["datasets"].append({
                "label": log_type.title(),
                "data": data_points
            })
        
        # Prepare pie chart data for log type distribution
        type_counts = defaultdict(int)
        for log in health_logs:
            type_counts[log.log_type] += 1
        
        pie_chart = {
            "labels": list(type_counts.keys()),
            "data": list(type_counts.values())
        }
        
        return {
            "time_series": time_series,
            "pie_chart": pie_chart
        }
    
    @staticmethod
    def _calculate_health_score(db: Session, pets: List[Pet]) -> float:
        """Calculate an overall health score based on recent activity."""
        if not pets:
            return 0.0
        
        total_score = 0
        for pet in pets:
            # Get recent logs (last 7 days)
            seven_days_ago = datetime.utcnow() - timedelta(days=7)
            recent_logs = db.query(HealthLog).filter(
                and_(
                    HealthLog.pet_id == pet.id,
                    HealthLog.log_date >= seven_days_ago
                )
            ).count()
            
            # Simple scoring: more recent logs = better health monitoring
            pet_score = min(recent_logs * 10, 100)  # Cap at 100
            total_score += pet_score
        
        return round(total_score / len(pets), 1)
    
    @staticmethod
    def _generate_alerts(db: Session, pets: List[Pet]) -> List[Dict[str, Any]]:
        """Generate health alerts and reminders."""
        alerts = []
        
        for pet in pets:
            # Check for pets without recent logs
            three_days_ago = datetime.utcnow() - timedelta(days=3)
            recent_logs_count = db.query(HealthLog).filter(
                and_(
                    HealthLog.pet_id == pet.id,
                    HealthLog.log_date >= three_days_ago
                )
            ).count()
            
            if recent_logs_count == 0:
                alerts.append({
                    "type": "reminder",
                    "pet_id": pet.id,
                    "pet_name": pet.name,
                    "message": f"No health logs recorded for {pet.name} in the last 3 days",
                    "severity": "low"
                })
            
            # Check for symptom logs
            recent_symptoms = db.query(HealthLog).filter(
                and_(
                    HealthLog.pet_id == pet.id,
                    HealthLog.log_type == "symptoms",
                    HealthLog.log_date >= three_days_ago
                )
            ).count()
            
            if recent_symptoms > 0:
                alerts.append({
                    "type": "health_concern",
                    "pet_id": pet.id,
                    "pet_name": pet.name,
                    "message": f"Symptoms recorded for {pet.name} recently",
                    "severity": "medium"
                })
        
        return alerts