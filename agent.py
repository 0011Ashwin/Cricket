import json
from typing import Dict, Any
import vertexai
from vertexai.generative_models import GenerativeModel, Part

class VisionAgent:
    """Agent responsible for extracting visual context from the image."""
    def __init__(self, model_name="gemini-1.5-pro-001"):
        self.model = GenerativeModel(
            model_name,
            system_instruction=["You are an expert cricket analyst focusing on visual details."]
        )

    def analyze(self, image_bytes: bytes, mime_type: str) -> str:
        image_part = Part.from_data(data=image_bytes, mime_type=mime_type)
        prompt = (
            "Analyze this cricket broadcast image. "
            "Extract the exact pitch map, field placements, or batsman stance depending on what is visible. "
            "Provide a detailed but concise 1-sentence summary of the detected visual state."
        )
        response = self.model.generate_content([image_part, prompt])
        return response.text.strip()


class StrategyAgent:
    """Agent responsible for tactical breakdown."""
    def __init__(self, model_name="gemini-1.5-pro-001"):
        self.model = GenerativeModel(
            model_name,
            system_instruction=["You are a master cricket tactician."]
        )

    def analyze(self, visual_context: str, query: str) -> str:
        prompt = (
            f"Given the following visual context from a live cricket match:\n"
            f"\"{visual_context}\"\n\n"
            f"And the user's specific query:\n"
            f"\"{query}\"\n\n"
            f"Cross-reference the visual context with the user's query. "
            f"Formulate a 2-3 sentence strategic breakdown of the situation."
        )
        response = self.model.generate_content([prompt])
        return response.text.strip()


class GamificationAgent:
    """Agent responsible for generating micro-prediction polls."""
    def __init__(self, model_name="gemini-1.5-pro-001"):
        self.model = GenerativeModel(
            model_name,
            system_instruction=["You are a sports engagement and gamification expert."]
        )

    def generate_poll(self, tactical_breakdown: str) -> Dict[str, Any]:
        prompt = (
            f"Based on the following tactical breakdown of a live cricket match:\n"
            f"\"{tactical_breakdown}\"\n\n"
            f"Generate a real-time, interactive micro-prediction poll for the user AND a 3D hologram simulation coordinate mapping.\n"
            f"Return ONLY a valid JSON object matching exactly this schema, without any markdown formatting or code blocks:\n"
            f"{{\n"
            f"    \"question\": \"<Dynamic micro-prediction question>\",\n"
            f"    \"option_a\": \"<Plausible outcome A>\",\n"
            f"    \"option_b\": \"<Plausible outcome B>\",\n"
            f"    \"hologram_simulation\": {{\n"
            f"        \"pitch_length\": \"short\" | \"good_length\" | \"full\" | \"yorker\",\n"
            f"        \"shot_direction\": \"cover\" | \"mid_wicket\" | \"fine_leg\" | \"straight\",\n"
            f"        \"aggression_level\": \"defensive\" | \"aggressive\"\n"
            f"    }}\n"
            f"}}"
        )
        response = self.model.generate_content(
            [prompt],
            generation_config={"response_mime_type": "application/json"}
        )
        try:
            return json.loads(response.text)
        except json.JSONDecodeError:
            # Fallback parsing
            cleaned_text = response.text.replace('```json', '').replace('```', '').strip()
            return json.loads(cleaned_text)


class OrchestratorAgent:
    """Core orchestrator that manages the sub-agents."""
    def __init__(self):
        self.vision_agent = VisionAgent()
        self.strategy_agent = StrategyAgent()
        self.gamification_agent = GamificationAgent()

    def process_payload(self, image_bytes: bytes, mime_type: str, query: str) -> Dict[str, Any]:
        """Routes data through the pipeline of sub-agents."""
        # Step 1: Vision
        visual_context = self.vision_agent.analyze(image_bytes, mime_type)
        
        # Step 2: Strategy
        tactical_breakdown = self.strategy_agent.analyze(visual_context, query)
        
        # Step 3: Gamification & Hologram Simulation Coordinates
        poll_data = self.gamification_agent.generate_poll(tactical_breakdown)
        
        return {
            "visual_context": visual_context,
            "tactical_breakdown": tactical_breakdown,
            "gamification_poll": {
                "question": poll_data.get("question", "What happens next?"),
                "option_a": poll_data.get("option_a", "Dot ball"),
                "option_b": poll_data.get("option_b", "Boundary")
            },
            "hologram_simulation": poll_data.get("hologram_simulation", {
                "pitch_length": "good_length",
                "shot_direction": "straight",
                "aggression_level": "defensive"
            })
        }
