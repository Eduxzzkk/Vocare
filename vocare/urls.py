from django.contrib import admin
from django.urls import include, path

from accounts.views import lading_page

urlpatterns = [
    path("", lading_page, name="landing"),
    path("admin/", admin.site.urls),
    path("accounts/", include("accounts.urls")),
    path("quizzes/", include("quizzes.urls")),
    path("carreiras/", include("carreiras.urls")),
]
