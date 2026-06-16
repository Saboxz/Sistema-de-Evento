const fs = require("fs");
const readline = require("readline");

const ARQUIVO_DADOS = "dados-eventos.json";

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

let banco = {
    eventos: [],
    participantes: [],
    proximoIdEvento: 1,
    proximoIdParticipante: 1
};

function perguntar(texto) {
    return new Promise(resolve => rl.question(texto, resposta => resolve(resposta.trim())));
}

async function pausar() {
    await perguntar("\nPressione ENTER para continuar...");
}

function limparTela() {
    console.clear();
}

function salvarDados() {
    fs.writeFileSync(ARQUIVO_DADOS, JSON.stringify(banco, null, 4), "utf8");
}

function carregarDados() {
    if (fs.existsSync(ARQUIVO_DADOS)) {
        const conteudo = fs.readFileSync(ARQUIVO_DADOS, "utf8");

        if (conteudo.trim() !== "") {
            banco = JSON.parse(conteudo);
        }
    }
}

async function lerNumero(mensagem) {
    while (true) {
        const valor = Number(await perguntar(mensagem));

        if (Number.isInteger(valor)) {
            return valor;
        }

        console.log("Digite um número válido.");
    }
}

function listarEventos() {
    console.log("\n=== EVENTOS CADASTRADOS ===");

    if (banco.eventos.length === 0) {
        console.log("Nenhum evento cadastrado.");
        return;
    }

    banco.eventos.forEach(evento => {
        console.log(
            `ID: ${evento.id} | Nome: ${evento.nome} | Tipo: ${evento.tipo} | Data: ${evento.data}`
        );
    });
}

function listarParticipantes() {
    console.log("\n=== PARTICIPANTES CADASTRADOS ===");

    if (banco.participantes.length === 0) {
        console.log("Nenhum participante cadastrado.");
        return;
    }

    banco.participantes.forEach(participante => {
        console.log(
            `ID: ${participante.id} | Nome: ${participante.nome} | Email: ${participante.email}`
        );
    });
}

async function cadastrarEvento() {
    limparTela();
    console.log("=== CADASTRAR EVENTO ===");

    const nome = await perguntar("Nome do evento: ");
    const tipo = await perguntar("Tipo do evento: ");
    const data = await perguntar("Data do evento: ");

    if (!nome || !tipo || !data) {
        console.log("Todos os campos são obrigatórios.");
        await pausar();
        return;
    }

    const novoEvento = {
        id: banco.proximoIdEvento++,
        nome,
        tipo,
        data,
        participantes: []
    };

    banco.eventos.push(novoEvento);
    salvarDados();

    console.log("\nEvento cadastrado com sucesso!");
    await pausar();
}

async function editarEvento() {
    limparTela();
    listarEventos();

    if (banco.eventos.length === 0) {
        await pausar();
        return;
    }

    const id = await lerNumero("\nDigite o ID do evento que deseja editar: ");
    const evento = banco.eventos.find(e => e.id === id);

    if (!evento) {
        console.log("Evento não encontrado.");
        await pausar();
        return;
    }

    console.log("\nDeixe em branco para manter o valor atual.");

    const nome = await perguntar(`Novo nome (${evento.nome}): `);
    const tipo = await perguntar(`Novo tipo (${evento.tipo}): `);
    const data = await perguntar(`Nova data (${evento.data}): `);

    if (nome) evento.nome = nome;
    if (tipo) evento.tipo = tipo;
    if (data) evento.data = data;

    salvarDados();

    console.log("\nEvento atualizado com sucesso!");
    await pausar();
}

async function excluirEvento() {
    limparTela();
    listarEventos();

    if (banco.eventos.length === 0) {
        await pausar();
        return;
    }

    const id = await lerNumero("\nDigite o ID do evento que deseja excluir: ");
    const indice = banco.eventos.findIndex(e => e.id === id);

    if (indice === -1) {
        console.log("Evento não encontrado.");
        await pausar();
        return;
    }

    banco.eventos.splice(indice, 1);
    salvarDados();

    console.log("\nEvento excluído com sucesso!");
    await pausar();
}

async function cadastrarParticipante() {
    limparTela();
    console.log("=== CADASTRAR PARTICIPANTE ===");

    const nome = await perguntar("Nome do participante: ");
    const email = await perguntar("Email do participante: ");

    if (!nome || !email) {
        console.log("Todos os campos são obrigatórios.");
        await pausar();
        return;
    }

    const novoParticipante = {
        id: banco.proximoIdParticipante++,
        nome,
        email
    };

    banco.participantes.push(novoParticipante);
    salvarDados();

    console.log("\nParticipante cadastrado com sucesso!");
    await pausar();
}

async function editarParticipante() {
    limparTela();
    listarParticipantes();

    if (banco.participantes.length === 0) {
        await pausar();
        return;
    }

    const id = await lerNumero("\nDigite o ID do participante que deseja editar: ");
    const participante = banco.participantes.find(p => p.id === id);

    if (!participante) {
        console.log("Participante não encontrado.");
        await pausar();
        return;
    }

    console.log("\nDeixe em branco para manter o valor atual.");

    const nome = await perguntar(`Novo nome (${participante.nome}): `);
    const email = await perguntar(`Novo email (${participante.email}): `);

    if (nome) participante.nome = nome;
    if (email) participante.email = email;

    salvarDados();

    console.log("\nParticipante atualizado com sucesso!");
    await pausar();
}

async function excluirParticipante() {
    limparTela();
    listarParticipantes();

    if (banco.participantes.length === 0) {
        await pausar();
        return;
    }

    const id = await lerNumero("\nDigite o ID do participante que deseja excluir: ");
    const indice = banco.participantes.findIndex(p => p.id === id);

    if (indice === -1) {
        console.log("Participante não encontrado.");
        await pausar();
        return;
    }

    banco.participantes.splice(indice, 1);

    banco.eventos.forEach(evento => {
        evento.participantes = evento.participantes.filter(idParticipante => idParticipante !== id);
    });

    salvarDados();

    console.log("\nParticipante excluído com sucesso!");
    await pausar();
}

async function vincularParticipanteEvento() {
    limparTela();

    listarEventos();
    if (banco.eventos.length === 0) {
        await pausar();
        return;
    }

    const idEvento = await lerNumero("\nDigite o ID do evento: ");
    const evento = banco.eventos.find(e => e.id === idEvento);

    if (!evento) {
        console.log("Evento não encontrado.");
        await pausar();
        return;
    }

    listarParticipantes();
    if (banco.participantes.length === 0) {
        await pausar();
        return;
    }

    const idParticipante = await lerNumero("\nDigite o ID do participante: ");
    const participante = banco.participantes.find(p => p.id === idParticipante);

    if (!participante) {
        console.log("Participante não encontrado.");
        await pausar();
        return;
    }

    if (evento.participantes.includes(idParticipante)) {
        console.log("Esse participante já está vinculado ao evento.");
        await pausar();
        return;
    }

    evento.participantes.push(idParticipante);
    salvarDados();

    console.log("\nParticipante vinculado ao evento com sucesso!");
    await pausar();
}

async function visualizarParticipantesDoEvento() {
    limparTela();

    listarEventos();

    if (banco.eventos.length === 0) {
        await pausar();
        return;
    }

    const idEvento = await lerNumero("\nDigite o ID do evento: ");
    const evento = banco.eventos.find(e => e.id === idEvento);

    if (!evento) {
        console.log("Evento não encontrado.");
        await pausar();
        return;
    }

    console.log(`\n=== PARTICIPANTES DO EVENTO: ${evento.nome} ===`);

    if (evento.participantes.length === 0) {
        console.log("Nenhum participante vinculado.");
        await pausar();
        return;
    }

    evento.participantes.forEach(idParticipante => {
        const participante = banco.participantes.find(p => p.id === idParticipante);

        if (participante) {
            console.log(
                `ID: ${participante.id} | Nome: ${participante.nome} | Email: ${participante.email}`
            );
        }
    });

    await pausar();
}

function mostrarMenu() {
    limparTela();
    console.log("==========================================");
    console.log("      SISTEMA DE EVENTOS ACADÊMICOS       ");
    console.log("==========================================");
    console.log("1  - Cadastrar evento");
    console.log("2  - Listar eventos");
    console.log("3  - Editar evento");
    console.log("4  - Excluir evento");
    console.log("5  - Cadastrar participante");
    console.log("6  - Listar participantes");
    console.log("7  - Editar participante");
    console.log("8  - Excluir participante");
    console.log("9  - Vincular participante a evento");
    console.log("10 - Visualizar participantes de um evento");
    console.log("0  - Sair");
    console.log("==========================================");
}

async function iniciarSistema() {
    carregarDados();

    let opcao;

    do {
        mostrarMenu();
        opcao = await lerNumero("Escolha uma opção: ");

        switch (opcao) {
            case 1:
                await cadastrarEvento();
                break;
            case 2:
                limparTela();
                listarEventos();
                await pausar();
                break;
            case 3:
                await editarEvento();
                break;
            case 4:
                await excluirEvento();
                break;
            case 5:
                await cadastrarParticipante();
                break;
            case 6:
                limparTela();
                listarParticipantes();
                await pausar();
                break;
            case 7:
                await editarParticipante();
                break;
            case 8:
                await excluirParticipante();
                break;
            case 9:
                await vincularParticipanteEvento();
                break;
            case 10:
                await visualizarParticipantesDoEvento();
                break;
            case 0:
                console.log("\nSistema encerrado.");
                break;
            default:
                console.log("\nOpção inválida.");
                await pausar();
        }
    } while (opcao !== 0);

    rl.close();
}

iniciarSistema();