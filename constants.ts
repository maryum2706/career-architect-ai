import { CodeState } from './types';

export const INITIAL_CODE: CodeState = {
  html: `<!DOCTYPE html>
<html lang="pt">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Career Architect AI</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <script src="https://unpkg.com/lucide@latest"></script>
    <style>
        body { font-family: 'Inter', sans-serif; background-color: #0f172a; color: white; }
        .gradient-text {
            background: linear-gradient(to right, #f59e0b, #ef4444);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .blob {
            position: absolute;
            filter: blur(90px);
            opacity: 0.3;
            z-index: -1;
            animation: float 10s infinite ease-in-out;
        }
        @keyframes float {
            0% { transform: translate(0, 0) scale(1); }
            50% { transform: translate(20px, -20px) scale(1.1); }
            100% { transform: translate(0, 0) scale(1); }
        }
        .glass-card {
            background: rgba(30, 41, 59, 0.4);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            transition: all 0.3s ease;
        }
        .glass-card:hover {
            border-color: rgba(245, 158, 11, 0.5);
            background: rgba(30, 41, 59, 0.6);
            transform: translateY(-5px);
        }
        .animate-fade-in-up {
            animation: fadeInUp 0.8s ease-out forwards;
        }
        @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
    </style>
</head>
<body class="min-h-screen flex flex-col relative overflow-x-hidden selection:bg-amber-500 selection:text-white">

    <!-- Background Effects -->
    <div class="blob bg-amber-600 w-96 h-96 rounded-full top-0 left-0 -translate-x-1/2 -translate-y-1/2"></div>
    <div class="blob bg-red-600 w-96 h-96 rounded-full bottom-0 right-0 translate-x-1/2 translate-y-1/2"></div>
    <div class="blob bg-blue-600 w-64 h-64 rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20"></div>

    <!-- Main Content -->
    <main class="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 text-center py-20">
        
        <div class="max-w-6xl mx-auto space-y-12 animate-fade-in-up">
            
            <!-- Badge -->
            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-800/80 border border-slate-700 text-amber-500 text-xs font-bold uppercase tracking-widest mb-6 shadow-lg">
                <span class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                A Revolução da IA Chegou
            </div>
            
            <!-- Headline -->
            <h1 class="text-5xl sm:text-7xl font-bold tracking-tight mb-6">
                Desenha o Teu <br/>
                <span class="gradient-text">Futuro Profissional</span>
            </h1>
            
            <p class="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
                Analisa a tua carreira, encontra formações de elite e antecipa o impacto da Inteligência Artificial na tua profissão com o Career Architect.
            </p>

            <!-- Feature Grid -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-8 text-left mt-16">
                
                <!-- Report Analyzer Card -->
                <div class="glass-card p-8 rounded-2xl relative group overflow-hidden">
                    <div class="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <i data-lucide="file-text" class="w-24 h-24"></i>
                    </div>
                    <div class="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center mb-6 text-red-500 border border-red-500/30">
                        <i data-lucide="bar-chart-2" class="w-6 h-6"></i>
                    </div>
                    <h3 class="text-xl font-bold mb-3 text-white">Report Analyzer</h3>
                    <p class="text-slate-400 text-sm leading-relaxed">
                        Transforma currículos ou textos sobre carreiras em <strong>Dashboards Interativos</strong>. Aceita upload de <span class="text-white font-medium">PDF</span> ou entrada direta de <span class="text-white font-medium">Texto</span> para calcular o teu Índice de Proteção contra IA.
                    </p>
                </div>

                <!-- Upskill Search Card -->
                <div class="glass-card p-8 rounded-2xl relative group overflow-hidden">
                    <div class="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <i data-lucide="graduation-cap" class="w-24 h-24"></i>
                    </div>
                    <div class="w-12 h-12 bg-amber-500/20 rounded-lg flex items-center justify-center mb-6 text-amber-500 border border-amber-500/30">
                        <i data-lucide="search" class="w-6 h-6"></i>
                    </div>
                    <h3 class="text-xl font-bold mb-3 text-white">Upskill Search</h3>
                    <p class="text-slate-400 text-sm leading-relaxed">
                        Localiza certificações e cursos <strong>gratuitos</strong> de instituições de prestígio mundial (Harvard, MIT, Google, Coursera) para modernizar o teu arsenal técnico.
                    </p>
                </div>

                <!-- Research Agent Card (Updated) -->
                <div class="glass-card p-8 rounded-2xl relative group overflow-hidden border-purple-500/30">
                    <div class="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <i data-lucide="bot" class="w-24 h-24"></i>
                    </div>
                    <div class="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-6 text-purple-400 border border-purple-500/30">
                        <i data-lucide="sparkles" class="w-6 h-6"></i>
                    </div>
                    <h3 class="text-xl font-bold mb-3 text-white">Agente de Pesquisa</h3>
                    <p class="text-slate-400 text-sm leading-relaxed mb-4">
                        O teu consultor de carreira IA. Esclarece dúvidas sobre mercado e tendências em tempo real.
                    </p>
                    <div class="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
                        <p class="text-[10px] text-slate-400 leading-normal">
                            <strong class="text-purple-400 uppercase tracking-wide block mb-1">Dica Pro:</strong>
                            O agente pode criar rascunhos para o Analyzer, mas para <strong class="text-white">resultados complexos</strong>, recomendamos gerar o relatório no Gemini, Claude ou ChatGPT e colar o texto aqui.
                        </p>
                    </div>
                </div>

            </div>

        </div>
    </main>
    <script>
        lucide.createIcons();
    </script>
</body>
</html>`,
  css: '',
  js: ''
};

export const SYSTEM_INSTRUCTION = `
You are an expert Frontend Developer and UI/UX Designer.
Your task is to generate clean, modern, and responsive HTML/CSS/JS code based on user requests.

RULES:
1. Always use Tailwind CSS via CDN for styling.
2. Use Lucide Icons (via CDN) for iconography.
3. Ensure the design is dark-mode centric (bg-slate-900 or similar).
4. Code must be a single valid HTML structure.
5. Add subtle animations where appropriate.
`;