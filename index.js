//Sistema A
async function buscarEDisparar(){
    const inputOriginal = document.getElementById('cepInput').value;
    const status = document.getElementById('statusSistemaA');

    //Limpando o input do CEP
    const cep = inputOriginal.replace(/\D/g, '');

    //Validação dp CEP 
    if(cep.length  !== 8){
        status.innerText = "Erro: O CEP deve ter exatamente 8 números.";
        return;
    }

    status.innerText = "Consultando viaCEP...";

    try{
        //Link do ViaCep 
        const url = `https://viacep.com.br/ws/${cep}/json/`;
        const response = await fetch(url);
        const dadosCep = await response.json();

        //Validação de dados
        if(dadosCep.erro === "true" || dadosCep.erro === true){
        status.innerText = "Erro: Este CEP não existe na base.";
        return;
        }

        status.innertext = "Endereço encontrado! Disparando Webhook...";

        //playload: o que será enviado ao sistema B
        const payloadWebhook = {
        evento: "Cliente.enderecp.atualizado",
        timestamp: new Date().toISOString(),
        dados: {
        logradouro: dadosCep.logradouro || "não informado", 
        bairro: dadosCep.bairro || "não informado",
        cidade: dadosCep.localidade,
        uf: dadosCep.uf
            }
        };

        //Evento que conecta os dois sistemas
        const eventoWebhook = new CustomEvent ('webhook_endpoint', {
        detail: payloadWebhook
    });

        //Timeout aplicado
        setTimeout(()=> {
          window.dispatchEvent(eventoWebhook);
          status.innerText = "Sucesso! Webhook enviado para o sistema B.";
        }, 1000);

    }catch (error) {
    //trata falhas
    status.innerText = "Erro crítico de rede ou API fora do ar.";
    console.error(error);
        }
}


//Sistema B 

window.addEventListener('webhook_endpoint', function(Webhook) {

    const CEPinfo = Webhook.detail;
    const preID = document.getElementById ('LogWebhook');

    console.log ("webhook recebido:", CEPinfo);
    preID.innerText =JSON.stringify (CEPinfo, null , 2);
 })






    

//Janela window - adicionar um evento que 'escuta' a webhook_endpoint
//Dentro do evento uma função/requisição 
//Constante para guardar os detalhes do cep recebido
//constante para puxar o id da tag pre do html
//Inserir texto na constante anterior = JSON.stringify(Constante detalhes cep, null, 2)
