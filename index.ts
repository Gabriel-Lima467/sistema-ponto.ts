
/// <reference types="node" />
import * as readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';

// ==========================================
// 1. CLASSES DO SISTEMA (Sem o 'export' para evitar erro de módulo local)
// ==========================================

class RegistroPonto {
  constructor(
    public entrada: Date,
    public status: string, // "Autorizado" ou "Negado"
    public saida?: Date
  ) {}
}

class User {
  public readonly id: string;
  public name: string;
  public email: string;
  private password!: string; 
  public createdAt: Date;
  public permissao!: string;
  public registros: RegistroPonto[] = [];

  constructor(name: string, email: string, password: string, permissao: string) {
    this.id = Math.random().toString(36).substring(2, 9);
    this.name = name.trim();
    this.email = email.trim();
    this.createdAt = new Date();

    // 1. Valida e salva a senha
    this.updatePassword(password);

    // 2. Valida e salva a permissão (tratando espaços e letras minúsculas)
    const permissaoFormatada = permissao.trim().toLowerCase();
    
    if (permissaoFormatada !== "visitante" && permissaoFormatada !== "funcionário" && permissaoFormatada !== "administrador") {
      console.log(`\n[AVISO] Permissão '${permissaoFormatada}' inválida. Definido como 'indefinida'.`);
      this.permissao = "indefinida";
    } else {
      this.permissao = permissaoFormatada;
    }
  }

  public updatePassword(newPassword: string): void {
    if (newPassword.trim().length < 6) {
      console.log("\n[AVISO] A senha deve ter no mínimo 6 caracteres. Senha padrão '123456' atribuída temporariamente.");
      this.password = "123456";
      return;
    }
    this.password = newPassword.trim();
  }

  public tentarEntrar(senhaDigitada: string): void {
    const dataAtual = new Date();

    if (senhaDigitada === this.password) {
      const registroSucesso = new RegistroPonto(dataAtual, "Autorizado");
      this.registros.push(registroSucesso);
      console.log(`\n✅ [SUCESSO] Bem-vindo, ${this.name}! Entrada autorizada.`);
    } else {
      const registroFalha = new RegistroPonto(dataAtual, "Negado");
      this.registros.push(registroFalha);
      console.log(`\n❌ [ERRO] Acesso negado para ${this.name}. Senha incorreta!`);
    }
  }

  public imprimirRelatorio(): void {
    console.log(`\n=== RELATÓRIO DE ACESSOS: ${this.name.toUpperCase()} ===`);
    if (this.registros.length === 0) {
      console.log("Nenhum registro encontrado para este usuário.");
    } else {
      this.registros.forEach((reg, index) => {
        const dataFormatada = reg.entrada.toLocaleString();
        console.log(`${index + 1}. Data: ${dataFormatada} | Status: ${reg.status}`);
      });
    }
    console.log("==============================================");
  }

  public getProfileSummary(): string {
    return `Usuário: ${this.name} | Permissão: ${this.permissao} | Criado em: ${this.createdAt.toLocaleDateString()}`;
  }
}

// ==========================================
// 2. LÓGICA DO MENU INTERATIVO (Agora usando Async/Await)
// ==========================================

const rl = readline.createInterface({ input, output });
let usuarioAtual: User | null = null;

async function iniciarSistema() {
  console.log("Bem-vindo ao Sistema de Ponto OO!");
  let rodando = true;

  while (rodando) {
    console.log("\n📌 --- MENU PRINCIPAL ---");
    console.log("1. Criar Usuário");
    console.log("2. Tentar Entrar (Bater Ponto)");
    console.log("3. Ver Relatório de Acessos");
    console.log("4. Ver Perfil do Usuário");
    console.log("5. Sair");

    const opcao = await rl.question("👉 Escolha uma opção: ");

    switch (opcao.trim()) {
      case '1':
        const nome = await rl.question("Nome: ");
        const email = await rl.question("Email: ");
        const senha = await rl.question("Senha (min 6 caracteres): ");
        const permissao = await rl.question("Permissão (visitante, funcionário, administrador): ");
        
        usuarioAtual = new User(nome, email, senha, permissao);
        console.log("\n✅ Usuário criado com sucesso!");
        break;

      case '2':
        if (!usuarioAtual) {
          console.log("\n⚠️ Crie um usuário primeiro (Opção 1).");
          break;
        }
        const senhaDigitada = await rl.question("Digite sua senha para entrar: ");
        usuarioAtual.tentarEntrar(senhaDigitada);
        break;

      case '3':
        if (!usuarioAtual) {
          console.log("\n⚠️ Crie um usuário primeiro (Opção 1).");
        } else {
          usuarioAtual.imprimirRelatorio();
        }
        break;

      case '4':
        if (!usuarioAtual) {
          console.log("\n⚠️ Crie um usuário primeiro (Opção 1).");
        } else {
          console.log("\n" + usuarioAtual.getProfileSummary());
        }
        break;

      case '5':
        console.log("\nSaindo do sistema... Até logo!");
        rodando = false;
        rl.close();
        break;

      default:
        console.log("\n⚠️ Opção inválida. Tente novamente.");
        break;
    }
  }
}

// Inicia o programa
iniciarSistema();