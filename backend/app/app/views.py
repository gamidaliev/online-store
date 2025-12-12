from django.contrib.auth.models import User

from rest_framework.generics import CreateAPIView, RetrieveAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated

from .serializers import UserSerializer, RegisterSerializer

class RegisterView(CreateAPIView):
    """
    POST /api/auth/register/
    Создаёт нового пользователя.
    """
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [AllowAny]


class CurrentUserView(RetrieveAPIView):
    """
    GET /api/auth/me/
    Возвращает данные текущего авторизованного пользователя.
    """
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user

