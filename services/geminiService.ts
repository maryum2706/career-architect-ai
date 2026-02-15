import { GoogleGenAI, Type } from "@google/genai";
import { CodeState } from "../types";
import { SYSTEM_INSTRUCTION } from "../constants";

let aiClient: GoogleGenAI | null = null;

const getAiClient = (): GoogleGenAI => {
  if (!aiClient) {
    // Access the API key using process.env.API_KEY as required by guidelines
    aiClient = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return aiClient;
};

// Helper function to strip conversational text and markdown from the AI response
const cleanHtmlOutput = (text: string): string => {
  if (!text) return "";
  
  // Remove markdown code blocks
  let cleaned = text.replace(/```html/g, '').replace(/```/g, '');

  // Find the start of the HTML document to ignore any intro text
  const docTypeIndex = cleaned.indexOf('<!DOCTYPE');
  const htmlIndex = cleaned.indexOf('<html');
  
  if (docTypeIndex !== -1) {
    cleaned = cleaned.substring(docTypeIndex);
  } else if (htmlIndex !== -1) {
    cleaned = cleaned.substring(htmlIndex);
  }

  return cleaned;
};

export type ReportStyle = 'Moderno' | 'Minimalista' | 'Corporativo';

const getStylePrompt = (style: ReportStyle, isComparison: boolean): string => {
  const commonData = "DADOS: Utiliza dados reais do mercado português referentes aos anos de 2025 e 2026. Idioma: Português de Portugal (PT-PT).";
  const protectionIndexRule = "ÍNDICE DE PROTEÇÃO IA: Ao apresentar este índice, justifica OBRIGATORIAMENTE com base em critérios da OECD ou World Economic Forum (interação humana vs tarefas repetitivas).";

  switch (style) {
    case 'Moderno':
      return `
      ESTILO: MODERNO (INOVAÇÃO)
      VISUAL:
      - Fundo: Dark Mode (#0f172a).
      - Efeitos: Glassmorphism (bg-white/10 backdrop-blur-md), Gradientes sutis (from-blue-500 to-purple-600), Bordas suaves.
      - Ícones: Lucide (via CDN) ou FontAwesome.
      - Tom: Entusiasta e motivador.
      
      ESTRUTURA E CONTEÚDO OBRIGATÓRIO:
      1. CABEÇALHO: Título impactante e resumo futurista.
      2. ÍNDICE DE PROTEÇÃO IA (Gráfico Central):
         - ${isComparison ? 'Gráfico de Barras/Radar Comparativo Animado' : 'Gráfico Circular (Doughnut) Central Animado'}.
         - ${protectionIndexRule}
      3. ${isComparison ? 'BATTLE ARENA' : 'LABORATÓRIO DE PROJETOS'}:
         - ${isComparison ? 'Comparação visual lado a lado com barras de progresso animadas.' : '3 Cards Informativos (NÃO botões) com efeito hover visual (scale/glow) descrevendo projetos práticos (Iniciante, Intermédio, Avançado).'}
      4. ${isComparison ? 'VEREDITO VISUAL' : 'TECH STACK'}:
         - ${isComparison ? 'Cards de vitória visual para cada categoria.' : 'Lista visual de tecnologias (Tech Stack) com ícones e barras de proficiência.'}
      5. RODAPÉ: "© 2026 Career Architect".
      
      ${commonData}
      `;

    case 'Minimalista':
      return `
      ESTILO: MINIMALISTA (CLAREZA)
      VISUAL:
      - Fundo: Branco ou muito claro (bg-slate-50).
      - Design: Clean, muito espaço em branco (whitespace), Tipografia Inter.
      - Cores: Destaque Verde Esmeralda (text-emerald-600) ou Azul Suave. Linhas finas (border-slate-200).
      - Layout: Otimizado para leitura vertical e mobile.
      - Tom: Pragmático e direto.

      ESTRUTURA E CONTEÚDO OBRIGATÓRIO:
      1. CABEÇALHO: Simples e direto.
      2. ANÁLISE DE PROTEÇÃO:
         - Texto claro e sucinto sobre o risco de automação.
         - ${protectionIndexRule}
      3. SKILLS GAP (Lista Direta):
         - Lista bullet points: O que tens vs O que precisas.
      4. ${isComparison ? 'COMPARATIVO LADO A LADO' : 'ROADMAP (Linha Cronológica Visual)'}:
         - ${isComparison ? 'Tabela limpa de prós e contras lado a lado.' : 'Linha do tempo vertical simplificada (Roadmap Visual) para evolução na carreira.'}
      5. CONCLUSÃO: Curta, pragmática e direta (max 3 linhas).
      6. RODAPÉ: "© 2026 Career Architect".

      ${commonData}
      `;

    case 'Corporativo':
      return `
      ESTILO: CORPORATIVO (AUTORIDADE)
      VISUAL:
      - Fundo: Branco ou Cinza (#f8fafc). Cabeçalhos em Navy Blue (#1e3a8a).
      - Cores: Sóbrias (Navy, Cinza Escuro, Branco).
      - Tipografia: Títulos com Serif (font-serif, ex: Playfair Display), Corpo Sans-serif.
      - Tom: Formal, analítico e baseado em dados.

      ESTRUTURA E CONTEÚDO OBRIGATÓRIO:
      1. RELATÓRIO EXECUTIVO (Cabeçalho): Formal e institucional.
      2. ANÁLISE DE MERCADO:
         - ${isComparison ? 'Gráficos de Barras Clássicos comparando as métricas.' : 'Gráfico de Barras sobre procura de mercado.'}
         - ${protectionIndexRule}
      3. TABELA SALARIAL (PT vs UE):
         - Tabela HTML estruturada comparando detalhadamente salários em Portugal vs Média da União Europeia.
      4. ANÁLISE ESTRATÉGICA (Matriz SWOT 2x2):
         - Grelha 2x2: Forças, Fraquezas, Oportunidades, Ameaças.
      5. FONTES E REFERÊNCIAS:
         - Secção dedicada citando fontes como INE, OECD e LinkedIn.
      6. RODAPÉ: "© 2026 Career Architect".

      ${commonData}
      `;
      
    default:
      return "";
  }
};

export interface AssistantResponse {
  text: string;
  sources?: { title: string; uri: string }[];
}

export const careerAssistantChat = async (
  userPrompt: string
): Promise<AssistantResponse> => {
  try {
    const ai = getAiClient();
    
    const systemPrompt = `
      És o "Agente de Pesquisa Career Architect", um especialista em percursos académicos e estratégia de carreira na era da IA.
      
      REGRAS DE RESPOSTA:
      1. RESPONDE APENAS a questões sobre:
         - As capacidades desta aplicação (Career Architect).
         - Pesquisas sobre carreiras, cursos académicos, certificações e tendências do mercado de trabalho.
         - Evolução profissional e impacto da IA em profissões específicas.
      2. Se o utilizador perguntar algo fora deste âmbito, recusa educadamente e explica qual é a tua função.
      3. Usa um tom profissional, motivador e informativo.
      4. O teu idioma de resposta é OBRIGATORIAMENTE Português de Portugal (PT-PT).
      
      SOBRE A APP:
      - Report Analyzer: Analisa PDFs ou TEXTO de cursos/carreiras e gera dashboards com Índice de Proteção contra IA. 
        *Nota Importante*: Embora tu (Agente) possas criar pequenos resumos, deves sugerir ao utilizador que, para relatórios profundos e detalhados para o Analyzer, utilizem ferramentas nativas poderosas como Gemini, Claude, Perplexity ou ChatGPT e colem o resultado no Analyzer.
      - Upskill Search: Procura cursos gratuitos e prestigiados de universidades como Harvard, MIT ou Coursera.
      - Career Architect: O nome da plataforma.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        tools: [{ googleSearch: {} }],
        temperature: 0.3,
      }
    });

    const text = response.text || "Não consegui processar a tua resposta.";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = chunks
      .filter(chunk => chunk.web)
      .map(chunk => ({ title: chunk.web!.title, uri: chunk.web!.uri }));

    return { text, sources };
  } catch (error) {
    console.error("Gemini Assistant Error:", error);
    return { text: "Erro ao comunicar com o serviço de pesquisa de carreira. Tenta novamente mais tarde." };
  }
};

export const analyzeCode = async (
  code: CodeState, 
  userPrompt: string
): Promise<string> => {
  try {
    const ai = getAiClient();
    const context = `
Current Code Context:
--- HTML ---
${code.html}
--- CSS ---
${code.css}
--- JS ---
${code.js}
----------------
`;
    const fullPrompt = `${context}\n\nUser Question: ${userPrompt}`;
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: fullPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.2, 
      }
    });
    return response.text || "I couldn't generate a response.";
  } catch (error) {
    return "Error communicating with AI service.";
  }
};

export interface CourseRecommendation {
  title: string;
  provider: string;
  description: string;
  difficulty: string;
  duration: string;
}

export const findCertifications = async (
  courseName: string
): Promise<{ courses: CourseRecommendation[]; chunks: any[] }> => {
  try {
    const ai = getAiClient();
    const prompt = `
      The user has a background in "${courseName}".
      Search for **PRESTIGIOUS AND FREE** (or Free Audit) courses/certifications to modernize their tech stack.
      Prioritize platforms like: **Coursera** (Free/Audit), **edX**, **Harvard CS50**, **MIT OpenCourseWare**, **Google Cloud**, **Microsoft Learn**, **Stanford Online**.
      Return a list of 4-6 relevant FREE recommendations in JSON format.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.5,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              provider: { type: Type.STRING },
              description: { type: Type.STRING },
              difficulty: { type: Type.STRING },
              duration: { type: Type.STRING },
            },
            required: ["title", "provider", "description", "difficulty", "duration"]
          }
        }
      },
    });

    let courses: CourseRecommendation[] = [];
    if (response.text) courses = JSON.parse(response.text);

    return {
      courses: courses,
      chunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  } catch (error) {
    return { courses: [], chunks: [] };
  }
};

export const generateCareerReport = async (
  input: { type: 'pdf' | 'text', data: string },
  style: ReportStyle = 'Moderno'
): Promise<string> => {
  try {
    const ai = getAiClient();
    const styleInstructions = getStylePrompt(style, false);

    const basePrompt = `
    Atua como um Designer de UI/UX Sénior e Estratégia de Carreira.
    Transforma a informação fornecida num **Dashboard HTML Moderno, Responsivo e Visualmente Impactante**.
    
    INSTRUÇÕES DE ESTILO E CONTEÚDO:
    ${styleInstructions}

    REQUISITOS TÉCNICOS GERAIS:
    - Retorna APENAS o código HTML completo.
    - IMPORTANTE: NÃO INCLUAS NENHUM TEXTO INTRODUTÓRIO. A TUA RESPOSTA DEVE COMEÇAR COM "<!DOCTYPE html>".
    - Inclui Tailwind CSS via CDN (script src="https://cdn.tailwindcss.com").
    - Inclui Chart.js via CDN (script src="https://cdn.jsdelivr.net/npm/chart.js").
    - O script JS para os gráficos deve estar no final do body.
    - Garante responsividade (maintainAspectRatio: false para gráficos).
    - Usa ícones SVG ou bibliotecas via CDN conforme o estilo.
    - **PROIBIDO**: NÃO incluas botões de "Ver Mais", "Saber Mais", "Download", "Inscrever" ou quaisquer botões clicáveis (CTAs) que não tenham função real implementada. O layout deve ser informativo e de leitura única.
    - **PDF/IMPRESSÃO**: Adiciona OBRIGATORIAMENTE no <style> a regra: "@media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }" para garantir que o fundo e cores apareçam corretamente ao exportar para PDF.
    `;

    let contents;
    if (input.type === 'pdf') {
       contents = [{ parts: [{ text: basePrompt }, { inlineData: { mimeType: 'application/pdf', data: input.data } }] }];
    } else {
       // Text input
       const textPrompt = `${basePrompt}\n\nCONTEXTO PARA ANÁLISE (RELATÓRIO DE TEXTO):\n${input.data}`;
       contents = [{ parts: [{ text: textPrompt }] }];
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: contents,
    });
    return cleanHtmlOutput(response.text || "");
  } catch (error: any) {
    console.error("Career Report Error:", error);
    const errorMessage = error.message || error.toString();
    if (errorMessage.includes("429") || errorMessage.includes("RESOURCE_EXHAUSTED")) {
        throw new Error("⚠️ Quota da API excedida. O sistema está sobrecarregado no momento. Por favor, aguarde alguns minutos e tente novamente.");
    }
    throw new Error("Falha ao analisar os dados de carreira. Verifique o seu ficheiro ou texto e tente novamente.");
  }
};

export const generateComparisonReport = async (
  profA: string,
  profB: string,
  style: ReportStyle = 'Moderno'
): Promise<string> => {
  try {
    const ai = getAiClient();
    const styleInstructions = getStylePrompt(style, true);

    const prompt = `
    Atua como um Estrategista de Carreira Sénior.
    O utilizador quer comparar duas profissões/cursos: **"${profA}" vs "${profB}"**.
    Gera um **Dashboard Comparativo HTML** interativo e visual.

    INSTRUÇÕES DE ESTILO E CONTEÚDO:
    ${styleInstructions}

    INSTRUÇÕES DE DADOS PARA COMPARAÇÃO (OBRIGATÓRIO PARA TODOS OS ESTILOS):
    Para CADA PROFISSÃO, tens de apresentar os seguintes 4 dados essenciais (adaptando a apresentação visual ao estilo escolhido):
         1. **Pontos Fortes**: 2-3 Principais vantagens.
         2. **Salário Médio (Portugal)**: Valor anual/mensal estimado (baseado em fontes reais).
         3. **Nível de Stress**: (Baixo/Médio/Alto).
         4. **Longevidade na Profissão**: Estimativa de anos.

    REQUISITOS TÉCNICOS GERAIS:
    - Retorna APENAS o código HTML completo.
    - IMPORTANTE: NÃO INCLUAS NENHUM TEXTO INTRODUTÓRIO. A TUA RESPOSTA DEVE COMEÇAR COM "<!DOCTYPE html>".
    - Inclui Tailwind CSS e Chart.js via CDN.
    - Script no final do body.
    - Animações suaves nos gráficos.
    - **PROIBIDO**: NÃO incluas botões de "Ver Mais", "Comparar Detalhes", "Download" ou quaisquer botões clicáveis (CTAs) que não tenham função real. O layout deve ser informativo e de leitura única.
    - **PDF/IMPRESSÃO**: Adiciona OBRIGATORIAMENTE no <style> a regra: "@media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }" para garantir que o fundo e cores apareçam corretamente ao exportar para PDF.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [{ parts: [{ text: prompt }] }],
    });
    return cleanHtmlOutput(response.text || "");
  } catch (error: any) {
    console.error("Comparison Report Error:", error);
    const errorMessage = error.message || error.toString();
    if (errorMessage.includes("429") || errorMessage.includes("RESOURCE_EXHAUSTED")) {
        throw new Error("⚠️ Quota da API excedida. O sistema está sobrecarregado no momento. Por favor, aguarde alguns minutos e tente novamente.");
    }
    throw new Error("Falha ao gerar o relatório comparativo. Tente novamente.");
  }
};
