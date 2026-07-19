from app.core.exceptions import ClinicalException
from app.schemas.dtos import AiPoseFrame, AiPoseValidateResponse

MIN_CONFIDENCE_FOR_REP = 0.5
MIN_VISIBILITY = 0.5


class AiPoseFrameValidator:
    """Validates on-device AI frames: schema already enforced by Pydantic; clinical rules here."""

    def validate(
        self,
        frame: AiPoseFrame,
        *,
        required_joints: list[str] | None = None,
    ) -> AiPoseValidateResponse:
        required = required_joints or []
        names = {lm.name for lm in frame.landmarks}
        missing = [j for j in required if j not in names]
        if missing:
            return AiPoseValidateResponse(
                valid=True,
                clinical_accepted=False,
                error_code="MISSING_LANDMARK",
                message="Required landmarks for this exercise are missing",
                details={"missing": missing},
            )

        low_vis = [
            lm.name
            for lm in frame.landmarks
            if lm.name in required and lm.visibility < MIN_VISIBILITY
        ]
        if low_vis:
            return AiPoseValidateResponse(
                valid=True,
                clinical_accepted=False,
                error_code="LOW_VISIBILITY",
                message="Landmark visibility too low for clinical use",
                details={"joints": low_vis},
            )

        if frame.derived.rep_candidate and frame.derived.confidence < MIN_CONFIDENCE_FOR_REP:
            return AiPoseValidateResponse(
                valid=True,
                clinical_accepted=False,
                error_code="LOW_CONFIDENCE_REP",
                message="Cannot credit a rep with low AI confidence",
                details={
                    "confidence": frame.derived.confidence,
                    "minimum": MIN_CONFIDENCE_FOR_REP,
                },
            )

        return AiPoseValidateResponse(
            valid=True,
            clinical_accepted=True,
            message="Frame accepted",
        )

    def require_clinical_accept(
        self,
        frame: AiPoseFrame,
        *,
        required_joints: list[str] | None = None,
    ) -> AiPoseValidateResponse:
        result = self.validate(frame, required_joints=required_joints)
        if not result.clinical_accepted:
            raise ClinicalException(
                error_code=result.error_code or "CLINICAL_VALIDATION_FAILED",
                message=result.message or "Clinical validation failed",
                details=result.details,
            )
        return result
