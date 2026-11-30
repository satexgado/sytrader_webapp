// URLs des serveurs : 'prod' pour la version déployée (sous-domaines LWS),
// 'dev' pour le développement local (php artisan serve + ng serve).

export const Server = {
  prod: {
    frontUrl: 'https://boutique.adamasidibe.com/',
    baseUrl: 'https://boutique-api.adamasidibe.com/api/',
    domaineUrl: 'https://boutique-api.adamasidibe.com/',
    serverFilePath: 'https://boutique-api.adamasidibe.com/storage/',
    home: '/',
    inscription: 'https://boutique.adamasidibe.com/auth/register',
    login: 'https://boutique.adamasidibe.com/auth/login',
    cgu: '/',
    paydunia: {
      masterKey: '',
      privateKey: '',
      publicKey: '',
      token: '',
      mode: 'test'
    }
  },
  dev: {
    frontUrl: 'http://localhost:4200/',
    baseUrl: 'http://127.0.0.1:8000/api/',
    domaineUrl: 'http://127.0.0.1:8000/',
    serverFilePath: 'http://127.0.0.1:8000/storage/',
    home: '/',
    inscription: 'http://localhost:4200/auth/register',
    login: 'http://localhost:4200/auth/login',
    cgu: '/',
    paydunia: {
      masterKey: '',
      privateKey: '',
      publicKey: '',
      token: '',
      mode: 'test'
    }
  }
};
