# Pulse

A React survey client with account creation, voting, editable answers and accessible results backed by a REST API or an in-memory demo.

## Run locally

Requires Node.js 26 and npm.

```sh
npm ci
npm test
npm run build
npm run dev
```

Choose **Try the demo** for three sample polls. The browser holds votes in memory until sign-out or refresh. No credentials are needed.

## Connect a server

Set `VITE_SURVEY_API` to the base URL of [the survey API](https://github.com/demetriusvasconcelosdev/clean-node-api), including `/api`. Restart Vite. Use a local server for development or HTTPS for a remote service. An administrator must add surveys before participants can vote.

The adapter uses POST `/signup` and `/login`, GET `/surveys` and GET or PUT `/surveys/:id/results`. It keeps the access token in the session closure. The domain computes demo counts independently of the UI. Tests cover session isolation, invalid selections and API error handling.

<!-- fluxo -->
## Fluxo da aplicação

Cadastre uma conta, abra a enquete sobre a data de entrega e selecione Thursday. Depois de **Submit vote**, confira o resultado e a identificação do seu voto. A execução usou a API local com uma enquete de exemplo e MongoDB temporário.

**1. Cadastro de conta**

![Cadastro de conta](docs/fluxo/1.png)

**2. Seleção de uma resposta**

![Seleção de uma resposta](docs/fluxo/2.png)

**3. Resultado confirmado pela API**

![Resultado confirmado pela API](docs/fluxo/3.png)
<!-- /fluxo -->
