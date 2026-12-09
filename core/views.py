from django.contrib.auth.decorators import login_required
from django.db import transaction
from django.shortcuts import get_object_or_404, redirect, render

from .models import Carreira, Quiz, Resposta, Tentativa


QUIZ_TEMPLATES = "accounts/integracao-django/templates/quizzes/"


@login_required(login_url="login")
def lista_quizzes(request):
    quizzes = Quiz.objects.prefetch_related("perguntas").all()
    return render(request, f"{QUIZ_TEMPLATES}lista_quizzes.html", {"quizzes": quizzes})


@login_required(login_url="login")
def detalhe_quiz(request, quiz_id):
    quiz = get_object_or_404(
        Quiz.objects.prefetch_related("perguntas__alternativas"), pk=quiz_id
    )
    perguntas = list(quiz.perguntas.all())
    if request.method == "POST":
        if not perguntas or any(not pergunta.alternativas.exists() for pergunta in perguntas):
            return render(request, f"{QUIZ_TEMPLATES}detalhe_quiz.html", {"quiz": quiz})

        respostas = []
        for pergunta in perguntas:
            alternativa_id = request.POST.get(f"pergunta_{pergunta.pk}")
            alternativa = next(
                (item for item in pergunta.alternativas.all() if str(item.pk) == alternativa_id),
                None,
            )
            if alternativa is None:
                return render(
                    request,
                    f"{QUIZ_TEMPLATES}detalhe_quiz.html",
                    {"quiz": quiz, "erro_respostas": "Responda todas as perguntas antes de concluir."},
                )
            respostas.append((pergunta, alternativa))

        with transaction.atomic():
            tentativa = Tentativa.objects.create(usuario=request.user, quiz=quiz)
            for pergunta, alternativa in respostas:
                Resposta.objects.create(tentativa=tentativa, pergunta=pergunta, alternativa=alternativa)
        return redirect("resultado_tentativa", tentativa_id=tentativa.pk)

    return render(request, f"{QUIZ_TEMPLATES}detalhe_quiz.html", {"quiz": quiz})


@login_required(login_url="login")
def resultado_tentativa(request, tentativa_id):
    tentativa = get_object_or_404(
        Tentativa.objects.select_related("quiz", "usuario").prefetch_related(
            "respostas__alternativa__pontuacoes__carreira"
        ),
        pk=tentativa_id,
        usuario=request.user,
    )
    respostas = list(tentativa.respostas.all())
    carreiras = Carreira.objects.all()
    perfil = []
    for carreira in carreiras:
        pontos = 0
        maximo = 0
        for resposta in respostas:
            pontuacoes_pergunta = resposta.pergunta.alternativas.all().values_list(
                "pontuacoes__carreira_id", "pontuacoes__pontos"
            )
            maximo += max(
                (valor or 0 for carreira_id, valor in pontuacoes_pergunta if carreira_id == carreira.pk),
                default=0,
            )
            pontos += sum(
                valor or 0
                for carreira_id, valor in resposta.alternativa.pontuacoes.values_list("carreira_id", "pontos")
                if carreira_id == carreira.pk
            )
        if maximo:
            perfil.append((carreira, pontos / maximo))
    perfil.sort(key=lambda item: item[1], reverse=True)
    return render(
        request,
        f"{QUIZ_TEMPLATES}resultado.html",
        {"tentativa": tentativa, "perfil": perfil},
    )


@login_required(login_url="login")
def lista_carreiras(request):
    carreiras = Carreira.objects.all().order_by("nome")
    return render(request, f"{QUIZ_TEMPLATES}lista_carreiras.html", {"carreiras": carreiras})
