from django.urls import path
from . import views

urlpatterns = [
    path("", views.lading_page, name="lading_page"),
    path("sobre-nos/", views.sobre_nos, name="sobre_nos"),
    path("login/", views.login_view, name="login"),
    path("logout/", views.logout_view, name="logout"),
    path("home/", views.home, name="home"),
    path("preview/autenticada/", views.home_preview, name="home_preview"),
    path("cadastro/", views.cadastro_view, name="cadastro"),

]
