from app.services.live_score_service import LiveScoreService


class LiveTools:
    def __init__(self, live_score_service: LiveScoreService) -> None:
        self.live_score_service = live_score_service

    def get_live_matches(self):
        return self.live_score_service.get_live_matches()
