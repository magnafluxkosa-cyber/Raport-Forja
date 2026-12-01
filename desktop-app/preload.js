'use strict';
/* Marchează pagina ca rulând în aplicația desktop K.A.D (ascunde butonul de instalare etc.). */
const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('kadDesktop', { app: true, platform: process.platform });
