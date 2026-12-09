from django.contrib import messages
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.shortcuts import redirect, render

from .models import CustomUser


def lading_page(request):
    if request.user.is_authenticated:
        return redirect("home")
    return render(request, "accounts/paginas/publica/index.html")


def sobre_nos(request):
    return render(request, "accounts/paginas/publica/sobre_nos.html")


def login_view(request):
    if request.user.is_authenticated:
        return redirect("home")
    if request.method != "POST":
        return redirect("lading_page")

    email = request.POST.get("email", "").strip()
    password = request.POST.get("password", "")
    if not email or not password:
        messages.error(request, "Preencha todos os campos.")
    else:
        user = authenticate(request, email=email, password=password)
        if user is not None:
            login(request, user)
            return redirect("home")
        messages.error(request, "E-mail ou senha inválidos.")
    return redirect("lading_page")


def cadastro_view(request):
    if request.user.is_authenticated:
        return redirect("home")
    template = "accounts/paginas/publica/cadastro.html"
    if request.method == "GET":
        return render(request, template)

    nome = request.POST.get("nome", "").strip()
    sobrenome = request.POST.get("sobrenome", "").strip()
    email = request.POST.get("email", "").strip()
    password = request.POST.get("senha", "")
    if not all((nome, sobrenome, email, password)):
        messages.error(request, "Preencha todos os campos.")
        return render(request, template)
    if not request.POST.get("aceite-termos"):
        messages.error(request, "Você precisa aceitar os termos.")
        return render(request, template)
    if CustomUser.objects.filter(email__iexact=email).exists():
        messages.error(request, "Este e-mail já está cadastrado.")
        return render(request, template)

    nome_completo = f"{nome} {sobrenome}".strip()
    if len(nome_completo) > 50:
        messages.error(request, "Nome e sobrenome devem ter no máximo 50 caracteres no total.")
        return render(request, template)
    try:
        validate_password(password)
    except ValidationError as error:
        for message in error.messages:
            messages.error(request, message)
        return render(request, template)

    user = CustomUser.objects.create_user(email=email, password=password, nome=nome_completo)
    login(request, user)
    return redirect("home")


@login_required(login_url="login")
def logout_view(request):
    if request.method == "POST":
        logout(request)
    return redirect("lading_page")


@login_required(login_url="login")
def home(request):
    return render(
        request,
        "accounts/paginas/autenticada/home.html",
        {
            "dashboard_preview": False,
            "dashboard_nome": request.user.nome,
            "dashboard_email": request.user.email,
        },
    )


def home_preview(request):
    return render(
        request,
        "accounts/paginas/autenticada/home.html",
        {
            "dashboard_preview": True,
            "dashboard_nome": "Marina Costa",
            "dashboard_email": "marina.costa@exemplo.com",
        },
    )
