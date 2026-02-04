import { Account, Client, Databases } from 'appwrite'

const client = new Client()
  .setEndpoint('https://sgp.cloud.appwrite.io/v1')
  .setProject('69832d2f000ac50b3f84')

const account = new Account(client)
const databases = new Databases(client)

export { account, client, databases }
