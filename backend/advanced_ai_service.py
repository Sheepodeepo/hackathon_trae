from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from models import Pet, HealthLog, SymptomAnalysis, CarePlan
from ai_service import AIService
import json
import uuid

class AdvancedAIService:
    def __init__(self):
        self.ai_service = AIService()
    
    def analyze_symptoms(self, db: Session, pet_id: str, symptoms: List[str], severity: str) -> Dict[str, Any]:
        """Analyze pet symptoms using AI and provide recommendations."""
        # Get pet information
        pet = db.query(Pet).filter(Pet.id == pet_id).first()
        if not pet:
            raise ValueError("Pet not found")
        
        # Get recent health history
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        recent_logs = db.query(HealthLog).filter(
            HealthLog.pet_id == pet_id,
            HealthLog.log_date >= thirty_days_ago
        ).order_by(HealthLog.log_date.desc()).limit(20).all()
        
        # Prepare context for AI analysis
        context = self._prepare_symptom_context(pet, symptoms, severity, recent_logs)
        
        # Get AI analysis
        ai_prompt = f"""
        Analyze the following pet health situation and provide professional veterinary guidance:
        
        Pet Information:
        - Name: {pet.name}
        - Breed: {pet.breed}
        - Age: {pet.age} years
        - Weight: {pet.weight or 'Unknown'} kg
        - Gender: {pet.gender or 'Unknown'}
        
        Current Symptoms (Severity: {severity}):
        {', '.join(symptoms)}
        
        Recent Health History:
        {context['health_history']}
        
        Please provide:
        1. A detailed analysis of the symptoms
        2. Possible causes or conditions
        3. Specific care recommendations
        4. Urgency level (low/medium/high/emergency)
        5. Whether a veterinary visit is recommended
        6. Home care instructions if applicable
        
        Format your response as a structured analysis.
        """
        
        try:
            ai_response = self.ai_service.get_recommendation(ai_prompt)
            
            # Parse AI response and determine urgency
            analysis_result = self._parse_symptom_analysis(ai_response, severity)
            
            # Save analysis to database
            symptom_analysis = SymptomAnalysis(
                pet_id=pet_id,
                symptoms=json.dumps(symptoms),
                severity=severity,
                analysis=analysis_result['analysis'],
                recommendations=json.dumps(analysis_result['recommendations']),
                urgency=analysis_result['urgency'],
                vet_required=analysis_result['vet_required']
            )
            
            db.add(symptom_analysis)
            db.commit()
            db.refresh(symptom_analysis)
            
            return {
                "analysis_id": symptom_analysis.id,
                "analysis": analysis_result['analysis'],
                "recommendations": analysis_result['recommendations'],
                "urgency": analysis_result['urgency'],
                "vet_required": analysis_result['vet_required'],
                "created_at": symptom_analysis.created_at.isoformat()
            }
            
        except Exception as e:
            # Fallback analysis if AI service fails
            return self._fallback_symptom_analysis(db, pet_id, symptoms, severity)
    
    def generate_care_plan(self, db: Session, pet_id: str, goals: Optional[List[str]] = None) -> Dict[str, Any]:
        """Generate a personalized care plan for a pet."""
        # Get pet information
        pet = db.query(Pet).filter(Pet.id == pet_id).first()
        if not pet:
            raise ValueError("Pet not found")
        
        # Get health history
        recent_logs = db.query(HealthLog).filter(
            HealthLog.pet_id == pet_id
        ).order_by(HealthLog.log_date.desc()).limit(50).all()
        
        # Get recent symptom analyses
        recent_analyses = db.query(SymptomAnalysis).filter(
            SymptomAnalysis.pet_id == pet_id
        ).order_by(SymptomAnalysis.created_at.desc()).limit(5).all()
        
        # Prepare context for AI
        context = self._prepare_care_plan_context(pet, recent_logs, recent_analyses, goals)
        
        ai_prompt = f"""
        Create a comprehensive, personalized care plan for this pet:
        
        Pet Information:
        - Name: {pet.name}
        - Breed: {pet.breed}
        - Age: {pet.age} years
        - Weight: {pet.weight or 'Unknown'} kg
        - Gender: {pet.gender or 'Unknown'}
        
        Health History Summary:
        {context['health_summary']}
        
        Recent Health Concerns:
        {context['recent_concerns']}
        
        Care Goals:
        {', '.join(goals) if goals else 'General health maintenance'}
        
        Please create a detailed care plan including:
        1. Daily care routine
        2. Weekly health monitoring tasks
        3. Monthly health milestones
        4. Nutrition recommendations
        5. Exercise guidelines
        6. Preventive care schedule
        7. Warning signs to watch for
        
        Format as a structured plan with specific, actionable items.
        """
        
        try:
            ai_response = self.ai_service.get_recommendation(ai_prompt)
            
            # Parse AI response into structured plan
            care_plan_data = self._parse_care_plan(ai_response, goals)
            
            # Save care plan to database
            care_plan = CarePlan(
                pet_id=pet_id,
                title=f"Personalized Care Plan for {pet.name}",
                description=care_plan_data['description'],
                schedule=json.dumps(care_plan_data['schedule']),
                milestones=json.dumps(care_plan_data['milestones']),
                status="active"
            )
            
            db.add(care_plan)
            db.commit()
            db.refresh(care_plan)
            
            return {
                "plan_id": care_plan.id,
                "title": care_plan.title,
                "description": care_plan.description,
                "schedule": care_plan_data['schedule'],
                "milestones": care_plan_data['milestones'],
                "status": care_plan.status,
                "created_at": care_plan.created_at.isoformat()
            }
            
        except Exception as e:
            # Fallback care plan if AI service fails
            return self._fallback_care_plan(db, pet_id, goals)
    
    def _prepare_symptom_context(self, pet: Pet, symptoms: List[str], severity: str, recent_logs: List[HealthLog]) -> Dict[str, str]:
        """Prepare context for symptom analysis."""
        health_history = []
        for log in recent_logs:
            health_history.append(f"{log.log_date.strftime('%Y-%m-%d')}: {log.log_type} - {log.description}")
        
        return {
            "health_history": "\n".join(health_history) if health_history else "No recent health logs available"
        }
    
    def _parse_symptom_analysis(self, ai_response: str, severity: str) -> Dict[str, Any]:
        """Parse AI response for symptom analysis."""
        # Simple parsing - in production, you might want more sophisticated NLP
        urgency_keywords = {
            "emergency": ["emergency", "urgent", "immediate", "critical"],
            "high": ["serious", "concerning", "worrying", "significant"],
            "medium": ["moderate", "monitor", "watch"],
            "low": ["mild", "minor", "routine"]
        }
        
        # Determine urgency based on severity and AI response
        urgency = "medium"  # default
        ai_lower = ai_response.lower()
        
        for level, keywords in urgency_keywords.items():
            if any(keyword in ai_lower for keyword in keywords):
                urgency = level
                break
        
        # Override based on severity
        if severity == "severe":
            urgency = "high" if urgency == "low" else urgency
        
        # Determine if vet visit is required
        vet_required = (
            urgency in ["high", "emergency"] or 
            severity == "severe" or
            any(word in ai_lower for word in ["veterinarian", "vet visit", "professional", "doctor"])
        )
        
        return {
            "analysis": ai_response,
            "recommendations": self._extract_recommendations(ai_response),
            "urgency": urgency,
            "vet_required": vet_required
        }
    
    def _extract_recommendations(self, ai_response: str) -> List[str]:
        """Extract actionable recommendations from AI response."""
        # Simple extraction - look for numbered lists or bullet points
        recommendations = []
        lines = ai_response.split('\n')
        
        for line in lines:
            line = line.strip()
            if (line.startswith(('1.', '2.', '3.', '4.', '5.', '-', '•')) or 
                'recommend' in line.lower() or 'should' in line.lower()):
                recommendations.append(line)
        
        return recommendations[:10]  # Limit to 10 recommendations
    
    def _prepare_care_plan_context(self, pet: Pet, recent_logs: List[HealthLog], 
                                 recent_analyses: List[SymptomAnalysis], goals: Optional[List[str]]) -> Dict[str, str]:
        """Prepare context for care plan generation."""
        # Summarize health history
        log_summary = {}
        for log in recent_logs:
            log_type = log.log_type
            if log_type not in log_summary:
                log_summary[log_type] = 0
            log_summary[log_type] += 1
        
        health_summary = ", ".join([f"{count} {log_type} logs" for log_type, count in log_summary.items()])
        
        # Summarize recent concerns
        recent_concerns = []
        for analysis in recent_analyses:
            if analysis.urgency in ["high", "medium"]:
                symptoms = json.loads(analysis.symptoms)
                recent_concerns.append(f"Symptoms: {', '.join(symptoms)} (Severity: {analysis.severity})")
        
        return {
            "health_summary": health_summary or "No recent health logs",
            "recent_concerns": "\n".join(recent_concerns) if recent_concerns else "No recent health concerns"
        }
    
    def _parse_care_plan(self, ai_response: str, goals: Optional[List[str]]) -> Dict[str, Any]:
        """Parse AI response into structured care plan."""
        return {
            "description": ai_response,
            "schedule": {
                "daily": ["Monitor eating and drinking", "Check energy levels", "Basic grooming"],
                "weekly": ["Weight check", "Detailed health observation", "Exercise assessment"],
                "monthly": ["Comprehensive health review", "Update care plan if needed"]
            },
            "milestones": [
                {"milestone": "Stable weight maintenance", "target_date": "1 month"},
                {"milestone": "Regular eating patterns", "target_date": "2 weeks"},
                {"milestone": "Active and playful behavior", "target_date": "1 week"}
            ]
        }
    
    def _fallback_symptom_analysis(self, db: Session, pet_id: str, symptoms: List[str], severity: str) -> Dict[str, Any]:
        """Provide fallback analysis when AI service is unavailable."""
        urgency = "medium" if severity == "moderate" else ("high" if severity == "severe" else "low")
        vet_required = severity == "severe" or len(symptoms) > 3
        
        analysis = f"Observed symptoms: {', '.join(symptoms)}. Severity level: {severity}. Please monitor closely and consult with a veterinarian if symptoms persist or worsen."
        
        recommendations = [
            "Monitor symptoms closely",
            "Ensure pet stays hydrated",
            "Provide comfortable resting area",
            "Contact veterinarian if symptoms worsen"
        ]
        
        if vet_required:
            recommendations.insert(0, "Schedule veterinary consultation")
        
        return {
            "analysis_id": str(uuid.uuid4()),
            "analysis": analysis,
            "recommendations": recommendations,
            "urgency": urgency,
            "vet_required": vet_required,
            "created_at": datetime.utcnow().isoformat()
        }
    
    def _fallback_care_plan(self, db: Session, pet_id: str, goals: Optional[List[str]]) -> Dict[str, Any]:
        """Provide fallback care plan when AI service is unavailable."""
        pet = db.query(Pet).filter(Pet.id == pet_id).first()
        
        return {
            "plan_id": str(uuid.uuid4()),
            "title": f"Basic Care Plan for {pet.name if pet else 'Pet'}",
            "description": "A basic care plan focusing on essential daily care and health monitoring.",
            "schedule": {
                "daily": ["Feed regular meals", "Provide fresh water", "Monitor behavior", "Basic exercise"],
                "weekly": ["Grooming session", "Weight check", "Health observation"],
                "monthly": ["Comprehensive health review", "Update care plan"]
            },
            "milestones": [
                {"milestone": "Establish routine", "target_date": "1 week"},
                {"milestone": "Stable health indicators", "target_date": "1 month"}
            ],
            "status": "active",
            "created_at": datetime.utcnow().isoformat()
        }