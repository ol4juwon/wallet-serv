# Wallet Service

## Tools
- **Nodejs**
- **Nestjs**
- **Typescript**
- **Postgres** - SQL Database
- **TypeOrm** ORM

## Endpoints
- Users [/users]
  1. Register new user [/register][POST]
  2. login [/login][POST]
- Wallet [/wallets]
  1. Create Wallet[/create][POST]
  2. Fund Wallet [/fund][POST]
  4. Transfer Funds [/transfer][POST]
  5. Fetch All User's wallet [/][GET]
  6. Fetch Single Wallet [/:id][GET]

## Environment Variables
1. JWT_SECRET
2. PG_HOST
3. PG_PORT
4. PG_USER
5. PG_PASS
6. PG_DATABASE_NAME

are to be store in the .env file

## Run instructions
Download/ clone the main branch.
Run the following commands
npm run install - to install all dependecies
npm run start:dev - to run in dev environment

## POSTMAN
https://www.postman.com/dark-comet-516371/workspace/testsss/collection/14081034-92bb8650-e036-4c46-9770-3f05fd60e8fb?action=share&source=copy-link&creator=14081034
