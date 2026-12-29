export interface Giocatore {
  nome: string;
  puntiTotale: number;
  puntiManche: number;
  withJolly: boolean;
  withGarage: boolean;
}

export interface Tabellone {
  titolo: string;
  frase: string;
  consonantiFinite: boolean;
  vocaliFinite: boolean;
}

export interface GameInfo {
  Giocatori?: Giocatore[];
  'Tabellone titolo'?: string;
  TabelloneInProgress?: string;
  TABELLONE?: Tabellone | string;
  GiocatoreTurno?: Giocatore | string;
  Fase?: string;
  VocaliFinite?: string | boolean;
  ConsonantiFinite?: string | boolean;
  Tabelloni?: number;
  TipoManche?: string;
  CategoriaManche?: string;
  ModalitaUltimoTurno?: string;
  VersioneSorteggioUltimoTurno?: number;
  GiocatorePrenotato?: string;
  ValoreCresce?: string;
  POSIZIONE?: number;
  JOLLY_USE?: boolean;
  GARAGE_USE?: boolean;
  RADDOPPIA_USE?: boolean;
  VALORE_CRESCE?: number;
  FRASE_TENTATA?: string;
  ESITO?: string;
  FINE?: string;
  TROVATE?: string;
  PUNTI?: string;
  CONTESTO?: string;
  CONSONANTE?: string;
  VOCALE?: string;
  SPICCHI?: (string | number)[];
  INDICE_SPICCHIO?: number;
  GIOCATORE_GIRO?: string;
  VERSIONE_ESTRAZIONE_RUOTA?: number;
  SPICCHIO: string | number;
  [key: string]: any; // Per gestire chiavi dinamiche
}

/**
 * Messaggio ricevuto via WebSocket dal backend:
 * { "tipo": "STATE", "data": { ...stato del gioco... } }
 */
export interface RealtimeMessage {
  tipo: string;
  data?: GameInfo;
}
