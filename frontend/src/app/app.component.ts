import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { GameService } from './services/game.service';
import { RealtimeService } from './services/realtime.service';
import { GameInfo, Tabellone, Giocatore, RealtimeMessage } from './models/game.model';
import { GiocatoriComponent } from './components/giocatori.component';
import { TabelloneComponent } from './components/tabellone.component';
import { AzioniComponent } from './components/azioni.component';
import { SetupComponent } from './components/setup.component';
import { MessaggioComponent } from './components/messaggio.component';
import { ClassificaComponent } from './components/classifica.component';

const passiMinimi = 3;
const casualeNumeroPassi=8;
const delayRuota = 150;


/** Intervallo (in ms) tra una chiamata automatica e l'altra nella manche AUTO_SINGOLA_CHIAMATA */
const AUTO_SINGOLA_CHIAMATA_INTERVALO_MS = 2000;

/** Durata (in secondi) del countdown nella fase TENTA prima del passaggio automatico del turno */
const TENTA_COUNTDOWN_SECONDI = 3;

/** Chiave localStorage con il giocatore associato a questo browser */
const GIOCATORE_CONNESSO_KEY = 'ruota.giocatoreConnesso';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, GiocatoriComponent, TabelloneComponent, AzioniComponent, SetupComponent, MessaggioComponent, ClassificaComponent],
  template: `
    <div class="container">
    <!--  
    <h1>🎡 RUOTA DELLA FORTUNA 🎡 <span class="ws-status" [ngClass]="wsConnesso ? 'ws-on' : 'ws-off'" title="Connessione real-time">{{ wsConnesso ? '🔗 LIVE' : '⚠️ OFFLINE' }}</span></h1>
-->
      
      <app-messaggio [lastMessage]="lastMessage"></app-messaggio>

      <div class="game-container">
        <app-classifica
          *ngIf="gameInfo?.Fase === 'FINE'"
          [giocatori]="gameInfo?.Giocatori || []">
        </app-classifica>

        <app-tabellone
          [tabellone]="getTabellone()"
          [giocatoreTurno]="getGiocatoreTurno()"
          [giocatori]="gameInfo?.Giocatori || []"
          [fase]="gameInfo?.Fase"
          [isAutoSingolaChiamata]="isAutoSingolaChiamata()"
          [valoreCresce]="gameInfo?.ValoreCresce"
          [tipoManche]="gameInfo?.TipoManche"
          [categoriaManche]="gameInfo?.CategoriaManche"
          [giocatorePrenotato]="gameInfo?.GiocatorePrenotato"
          [posizione]="gameInfo?.POSIZIONE"
          >
        </app-tabellone>

        <app-azioni
          *ngIf="gameInfo?.Fase !== 'FINE'"
          [giocatori]="gameInfo?.Giocatori || []"
          [fase]="gameInfo?.Fase"
          [canPlay]="canPlay()"
          [ultimoSpicchio]="ultimoSpicchio"
          [spicchioAnimazione]="spicchioAnimazione"
          [spicchioPrecedente]="spicchioPrecedente"
          [spicchioSuccessivo]="spicchioSuccessivo"
          [spicchioDopoSuccessivo]="spicchioDopoSuccessivo"
          [spicchioTerzoSuccessivo]="spicchioTerzoSuccessivo"
          [giraInCorso]="giraInCorso"
          [tipoManche]="gameInfo?.TipoManche"
          [categoriaManche]="gameInfo?.CategoriaManche"
          [modalitaUltimoTurno]="gameInfo?.ModalitaUltimoTurno"
          [giocatoreTurno]="getGiocatoreTurno()?.nome"
          [giocatorePrenotato]="gameInfo?.GiocatorePrenotato"
          [timerAttivo]="isTimerAttivo()"
          [isAutoSingolaChiamata]="isAutoSingolaChiamata()"
          [tentaCountdown]="tentaCountdown"
          [tentaTimerAttivo]="tentaTimerAttivo"
          [giocatoreConnesso]="giocatoreConnesso"
          [puoAgire]="puoAgire()"
          (onGira)="giraRuota()"
          (onConsonante)="chiamaConsonante($event)"
          (onVocale)="compraVocale($event)"
          (onSoluzione)="tentaSoluzione($event)"
          (onStopTimer)="stopAutoSingolaChiamataLoopManuale()"
          (onPrenota)="prenota($event)"
          (onStartTimer)="riprendiAutoSingolaChiamataLoop()"
          (onDaiSoluzione)="stopTentaTimerManuale()">
        </app-azioni>

        <app-giocatori
          *ngIf="gameInfo?.Fase !== 'FINE'"
          [giocatori]="gameInfo?.Giocatori || []"
          [fase]="gameInfo?.Fase"
          [giocatoreConnesso]="giocatoreConnesso"
          (onConnetti)="connettiGiocatore($event)"
          (onAdd)="addGiocatore($event)"
          (onDelete)="deleteGiocatore($event)"
          (onReset)="resetGiocatori()">
        </app-giocatori>

        <div class="debug-info" *ngIf="showDebug">
          <h3>Debug Info</h3>
          <pre>{{ gameInfo | json }}</pre>
        </div>

        <app-setup
          [fase]="gameInfo?.Fase"
          [canStart]="canStartGame()"
          (onAvvia)="avviaGame($event)"
          (onReset)="initGame()">
        </app-setup>

      </div>
    </div>
  `,
  styles: [`
    .game-container {
      max-width: 100%;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .ws-status {
      display: inline-block;
      vertical-align: middle;
      margin-left: 10px;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 0.35em;
      font-weight: bold;
      letter-spacing: 0.5px;

      &.ws-on {
        background: #2ecc71;
        color: white;
      }

      &.ws-off {
        background: #e74c3c;
        color: white;
        animation: blink 1s infinite;
      }
    }

    @keyframes blink {
      50% { opacity: 0.4; }
    }

    .debug-info {
      margin-top: 0;
      padding: 14px;
      background: #f8f9fa;
      border-radius: 10px;
      border: 2px dashed #dee2e6;
      
      h3 {
        margin-bottom: 10px;
      }
      
      pre {
        max-height: 400px;
        overflow: auto;
        font-size: 0.85em;
        background: white;
        padding: 15px;
        border-radius: 5px;
      }
    }
  `]
})
export class AppComponent implements OnInit, OnDestroy {
  gameInfo?: GameInfo;
  ultimoSpicchio?: string | number;
  spicchioAnimazione?: string | number;
  spicchioPrecedente?: string | number;
  spicchioSuccessivo?: string | number;
  spicchioDopoSuccessivo?: string | number;
  spicchioTerzoSuccessivo?: string | number;
  giraInCorso = false;
  sorteggioUltimoRoundInCorso = false;
  lastMessage?: { text: string; type: string };
  showDebug = false;
  private autoSingolaChiamataTimer?: ReturnType<typeof setInterval>;
  private timerStoppatoManualmente = false;
  /** Timer ripreso da un altro client: qui si rispecchia solo lo stato in UI. */
  private timerRemotoAttivo = false;
  private tentaTimer?: ReturnType<typeof setInterval>;
  tentaCountdown?: number;
  tentaTimerAttivo = false;
  private tentaTimerStoppatoManualmente = false;
  private realtimeSubscription?: Subscription;
  private statoConnessioneSubscription?: Subscription;
  private timerStepSorteggio?: ReturnType<typeof setTimeout>;
  private timerGiroRuota?: ReturnType<typeof setTimeout>;
  private ultimaVersioneEstrazioneRuota = 0;
  /** undefined finché non si riceve il primo stato dal server. */
  private versioneSorteggioUltimoTurno?: number;
  private resyncTimer?: ReturnType<typeof setInterval>;
  private ultimoResync = 0;
  /** Giocatore associato a questo browser (undefined = modalità regia). */
  giocatoreConnesso?: string;
  /** Stato della connessione WebSocket (mostrato in UI). */
  wsConnesso = true;

  constructor(
    private gameService: GameService,
    private realtimeService: RealtimeService
  ) {}

  ngOnInit(): void {
    this.giocatoreConnesso = localStorage.getItem(GIOCATORE_CONNESSO_KEY) ?? undefined;
    this.loadGameInfo();
    // Sottoscrizione agli aggiornamenti real-time: quando un altro client
    // modifica lo stato del gioco, il tabellone si aggiorna automaticamente.
    this.realtimeService.connect();
    this.realtimeSubscription = this.realtimeService.getMessages().subscribe((messaggio) => {
      this.handleRealtimeMessage(messaggio);
    });
    // Indicatore di stato della connessione real-time
    this.statoConnessioneSubscription = this.realtimeService.getStatoConnessione().subscribe((connesso) => {
      this.wsConnesso = connesso;
    });
    // Fallback: se il WebSocket non e' connesso, risincronizza via HTTP
    // (garantisce la sincronizzazione anche senza WebSocket, es. proxy senza
    // supporto ws o backend momentaneamente irraggiungibile)
    this.resyncTimer = setInterval(() => this.resyncSeOffline(), 5000);
  }

  ngOnDestroy(): void {
    this.realtimeSubscription?.unsubscribe();
    this.statoConnessioneSubscription?.unsubscribe();
    if (this.resyncTimer) {
      clearInterval(this.resyncTimer);
      this.resyncTimer = undefined;
    }
    this.realtimeService.disconnect();
    this.stopAutoSingolaChiamataLoop();
    this.stopTentaCountdown();
    if (this.timerStepSorteggio) {
      clearTimeout(this.timerStepSorteggio);
      this.timerStepSorteggio = undefined;
    }
    if (this.timerGiroRuota) {
      clearTimeout(this.timerGiroRuota);
      this.timerGiroRuota = undefined;
    }
  }

  /**
   * Il tab torna visibile (o la finestra riprende il focus): forza un
   * riallineamento immediato per non restare indietro rispetto al gioco.
   */
  @HostListener('document:visibilitychange')
  onVisibilityChange(): void {
    if (!document.hidden) {
      this.resincronizza();
    }
  }

  @HostListener('window:focus')
  onWindowFocus(): void {
    this.resincronizza();
  }

  /** Riallinea lo stato: riconnette il WS se caduto e chiede lo stato corrente. */
  private resincronizza(): void {
    // Debounce: focus e visibilitychange possono arrivare insieme
    const ora = Date.now();
    if (ora - this.ultimoResync < 1000) {
      return;
    }
    this.ultimoResync = ora;
    if (!this.realtimeService.isConnesso()) {
      this.realtimeService.connect();
    }
    this.resyncDaHttp();
  }

  /** Rilegge lo stato via HTTP e lo applica senza avviare timer/loop locali. */
  private resyncDaHttp(): void {
    this.gameService.getGameInfo().subscribe({
      next: (data) => this.applyRealtimeState(data),
      error: () => {/* il server non e' raggiungibile: si riprovera' al prossimo tick */}
    });
  }

  /** Poll di sicurezza: solo quando il WebSocket e' offline. */
  private resyncSeOffline(): void {
    if (!this.realtimeService.isConnesso()) {
      this.resyncDaHttp();
    }
  }

  loadGameInfo(): void {
    this.gameService.getGameInfo().subscribe({
      next: (data) => {
        this.setGameInfo(data);
      },
      error: (err) => {
        console.error('Errore caricamento info gioco:', err);
        this.showMessage('Errore di connessione al server', 'error');
      }
    });
  }

  private setGameInfo(data: GameInfo): void {
    this.gameInfo = data;
    if (data.Fase === 'SETUP') {
      if (this.timerGiroRuota) {
        clearTimeout(this.timerGiroRuota);
        this.timerGiroRuota = undefined;
      }
      this.giraInCorso = false;
      this.spicchioAnimazione = undefined;
      this.spicchioPrecedente = undefined;
      this.spicchioSuccessivo = undefined;
      this.spicchioDopoSuccessivo = undefined;
      this.spicchioTerzoSuccessivo = undefined;
      this.ultimaVersioneEstrazioneRuota = 0;
    }
    this.handleStepUltimoRound(data);
    this.handleTipoManche();
    this.handleTentaFase();
  }

  private handleStepUltimoRound(data: GameInfo): void {
    const versione = data.VersioneSorteggioUltimoTurno ?? 0;
    // Al primo stato (es. dopo un refresh) il sorteggio è già avvenuto: niente notifica
    const versionePrecedente = this.versioneSorteggioUltimoTurno;
    if (versionePrecedente === undefined || data.CategoriaManche !== 'ULTIMO_TURNO' || data.Fase === 'FINE') {
      this.sorteggioUltimoRoundInCorso = false;
      this.versioneSorteggioUltimoTurno = versione;
      return;
    }
    if (!data.ModalitaUltimoTurno || versione <= versionePrecedente) {
      return;
    }

    this.versioneSorteggioUltimoTurno = versione;
    this.sorteggioUltimoRoundInCorso = true;
    const chiGira = data.ModalitaUltimoTurno === 'GIRA_GIMMI'
      ? 'GIMMI'
      : data.GiocatoreTurno;
    setTimeout(() => {
      this.showMessage(
        `🎲 Ultimo round: ${data.ModalitaUltimoTurno}. Ora gira ${chiGira}.`,
        'info'
      );
    });
    if (this.timerStepSorteggio) {
      clearTimeout(this.timerStepSorteggio);
    }
    this.timerStepSorteggio = setTimeout(() => {
      this.sorteggioUltimoRoundInCorso = false;
      this.timerStepSorteggio = undefined;
    }, 1500);
  }

  /**
   * Messaggio ricevuto via WebSocket dal backend.
   */
  private handleRealtimeMessage(messaggio: RealtimeMessage): void {
    const contesto = messaggio.data?.CONTESTO;
    if (contesto === 'GIRA') {
      this.avviaAnimazioneRuota(messaggio.data!);
      return;
    } else if (contesto === 'SOLUZIONE'){
        this.handleSoluzione(messaggio.data!);
    } else if (contesto === 'CONSONANTE'){
      this.handleChiamaConsonante(messaggio.data!);
    } else if (contesto === 'VOCALE'){
      this.handleCompraVocale(messaggio.data!);
    }
    if (messaggio.tipo !== 'STATE' || !messaggio.data) {
      return;
    }
    this.applyRealtimeState(messaggio.data);
  }

  /**
   * Un altro client ha ripreso il timer dell'auto singola chiamata: qui il
   * loop HTTP NON riparte (lo esegue solo il client che ha premuto RIPRENDI,
   * altrimenti le chiamate si duplicherebbero), viene rispecchiato lo stato
   * del timer in UI e gli aggiornamenti arrivano via broadcast STATE.
   */
  private handleRiprendiTimerRealtime(): void {
    if (!this.isAutoSingolaChiamata() || this.gameInfo?.Fase !== 'GIRA') {
      return;
    }
    this.timerStoppatoManualmente = false;
    this.timerRemotoAttivo = !this.autoSingolaChiamataTimer;
  }

  /**
   * Applica uno stato ricevuto real-time (WebSocket) da un altro client.
   *
   * Aggiorna lo stato del gioco e il risultato della ruota, ma NON fa
   * ripartire i timer/loop (auto singola chiamata, fase TENTA): quelli sono
   * gestiti solo dal client che ha eseguito l'azione via HTTP, per evitare
   * chiamate duplicate/concorrenti da più tab/client.
   */
  private applyRealtimeState(data: GameInfo): void {
    // Riallinea il risultato della ruota se il payload lo contiene
    if (data['SPICCHIO'] !== undefined) {
      this.ultimoSpicchio = data['SPICCHIO'];
    } else if (data['TROVATE'] !== undefined || data['FINE'] !== undefined || data['ESITO'] !== undefined) {
      this.ultimoSpicchio = undefined;
    }

    this.gameInfo = data;

    // Ferma i timer locali se la fase ricevuta non li richiede più
    this.handleTentaFaseRealtime();
    this.handleTipoMancheRealtime();

    if (data['CONTESTO'] === 'PRENOTA') {
      this.handlePrenotaRealtime(data);
    }

    if (data['RIPRENDI_TIMER'] === true || data['RIPRENDI_TIMER'] === 'true') {
      this.handleRiprendiTimerRealtime();
    }
  }

  /**
   * Un altro client ha prenotato la soluzione: stesso comportamento del client
   * che preme PRENOTA (stop manuale del timer e avvio del countdown TENTA).
   */
  private handlePrenotaRealtime(data: GameInfo): void {
    this.stopAutoSingolaChiamataLoopManuale();
    this.handleTentaFase();
    const nome = data['GiocatorePrenotato'];
    if (nome && nome !== '--') {
      this.showMessage(`Giocatore ${nome} prenota la soluzione`, 'info');
    }
  }

  private handleTentaFaseRealtime(): void {
    if (this.gameInfo?.Fase !== 'TENTA') {
      this.stopTentaCountdown();
    }
  }

  private handleTipoMancheRealtime(): void {
    // Usciti dalla manche auto singola chiamata: ferma l'eventuale loop locale
    if (!this.isAutoSingolaChiamata() || this.gameInfo?.Fase !== 'GIRA') {
      this.stopAutoSingolaChiamataLoop();
      this.timerStoppatoManualmente = false;
      return;
    }
    // In manche auto singola chiamata il timer gira sul client che ha avviato:
    // qui lo si rispecchia in UI senza eseguire il loop HTTP.
    if (!this.autoSingolaChiamataTimer && !this.timerStoppatoManualmente) {
      this.timerRemotoAttivo = true;
    }
  }

  isAutoSingolaChiamata(): boolean {
    return this.gameInfo?.TipoManche === 'AUTO_SINGOLA_CHIAMATA' || this.gameInfo?.TipoManche === 'SUPER_FAST';
  }

  private handleTipoManche(): void {
    if (this.isAutoSingolaChiamata()  && this.gameInfo?.Fase === 'GIRA') {
      // Riavvio automatico solo se non è stato stoppato manualmente dall'utente
      if (!this.timerStoppatoManualmente) {
        this.startAutoSingolaChiamataLoop();
      }
      return;
    }

    this.stopAutoSingolaChiamataLoop();
    // Usciti dalla manche, anche un eventuale stop manuale viene dimenticato
    this.timerStoppatoManualmente = false;
  }

  isTimerAttivo(): boolean {
    return !!this.autoSingolaChiamataTimer || this.timerRemotoAttivo;
  }

  /**
   * L'utente preme RIPRENDI TIMER: oltre a far ripartire il loop locale,
   * avvisa il backend (riprendi=true) che propaga l'evento agli altri client.
   */
  riprendiAutoSingolaChiamataLoop(): void {
    this.startAutoSingolaChiamataLoop();
    const nascondi = this.gameInfo?.TipoManche === 'SUPER_FAST';
    this.gameService.autoSingolaChiamata(nascondi, true).subscribe({
      next: (data) => {
        this.setGameInfo(data);
      },
      error: (err) => {
        console.error('Errore ripresa auto singola chiamata:', err);
        this.showMessage('Errore chiamata automatica', 'error');
      }
    });
  }

  startAutoSingolaChiamataLoop(): void {
    this.timerStoppatoManualmente = false;
    this.timerRemotoAttivo = false;

    if (this.autoSingolaChiamataTimer) {
      return;
    }

    this.autoSingolaChiamataTimer = setInterval(() => {
      const nascondi = this.gameInfo?.TipoManche === 'SUPER_FAST';
      this.gameService.autoSingolaChiamata(nascondi).subscribe({
        next: (data) => {
          this.setGameInfo(data);
        },
        error: (err) => {
          console.error('Errore auto singola chiamata:', err);
          this.showMessage('Errore chiamata automatica', 'error');
        }
      });
    }, AUTO_SINGOLA_CHIAMATA_INTERVALO_MS);
  }

  stopAutoSingolaChiamataLoop(): void {
    this.timerRemotoAttivo = false;
    if (this.autoSingolaChiamataTimer) {
      clearInterval(this.autoSingolaChiamataTimer);
      this.autoSingolaChiamataTimer = undefined;
    }
  }

  stopAutoSingolaChiamataLoopManuale(): void {
    this.timerStoppatoManualmente = true;
    this.stopAutoSingolaChiamataLoop();
  }

  /**
   * Fase TENTA: parte un timer di 3 secondi in cui si può solo dare la soluzione.
   * Allo scadere del timer il turno passa automaticamente via gameService.passa().
   */
  private handleTentaFase(): void {
    if (this.gameInfo?.Fase === 'TENTA') {
      // Timer già attivo o fermato dall'utente: non ripartire ad ogni aggiornamento dello stato
      if (this.tentaTimer || this.tentaTimerStoppatoManualmente) {
        return;
      }
      this.tentaTimerAttivo = true;
      this.tentaCountdown = TENTA_COUNTDOWN_SECONDI;
      this.tentaTimer = setInterval(() => {
        this.tentaCountdown = (this.tentaCountdown ?? TENTA_COUNTDOWN_SECONDI) - 1;
        if (this.tentaCountdown <= 0) {
          this.tentaTimerAttivo = false;
          this.tentaCountdown = 0;
          if (this.tentaTimer) {
            clearInterval(this.tentaTimer);
            this.tentaTimer = undefined;
          }
          this.passaTurno();
        }
      }, 1000);
    } else {
      this.stopTentaCountdown();
    }
  }

  private stopTentaCountdown(): void {
    if (this.tentaTimer) {
      clearInterval(this.tentaTimer);
      this.tentaTimer = undefined;
    }
    this.tentaTimerAttivo = false;
    this.tentaCountdown = undefined;
    this.tentaTimerStoppatoManualmente = false;
  }

  /**
   * Il giocatore preme "DO LA SOLUZIONE": ferma il countdown e l'auto-passa,
   * lasciando il tempo di scrivere e inviare la soluzione.
   */
  stopTentaTimerManuale(): void {
    this.tentaTimerStoppatoManualmente = true;
    this.tentaTimerAttivo = false;
    if (this.tentaTimer) {
      clearInterval(this.tentaTimer);
      this.tentaTimer = undefined;
    }
    this.tentaCountdown = this.tentaCountdown ?? 0;
    this.showMessage('⏸️ Tempo fermato! Ora dai la soluzione', 'info');
  }

  passaTurno(): void {
    // Se l'utente ha già dato la soluzione (fase cambiata) non bisogna passare
    if (this.gameInfo?.Fase !== 'TENTA') {
      return;
    }
    this.gameService.passa().subscribe({
      next: (data) => {
        this.setGameInfo(data);
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'Errore nel passaggio del turno', 'error');
      }
    });
  }

  canStartGame(): boolean {
    const giocatori = this.gameInfo?.Giocatori || [];
    const tabelloneTitolo = this.gameInfo?.['Tabellone titolo'];
    const tabellone = this.gameInfo?.TABELLONE;
    
    // Può avviare se ha giocatori e il tabellone non è attivo (è "--" o non esiste)
    const result = this.gameInfo !== undefined && 
           giocatori.length > 0 && 
           (tabelloneTitolo === '--' || tabelloneTitolo === undefined) &&
           (tabellone === '--' || tabellone === undefined || typeof tabellone === 'string');
    
    return result;
  }

  canPlay(): boolean {
    if (this.sorteggioUltimoRoundInCorso) {
      return false;
    }
    const fase = this.gameInfo?.Fase;
    if (this.gameInfo?.TipoManche === 'DOPO_CAMPANELLA'){
      return true;
    } else {
      return this.gameInfo !== undefined && 
           (fase === 'GIRA' || fase === 'PARLA' || fase === 'TENTA');
    }
  }

  /** Associa (o dissocia) questo browser a un giocatore. */
  connettiGiocatore(nome?: string): void {
    this.giocatoreConnesso = nome;
    if (nome) {
      localStorage.setItem(GIOCATORE_CONNESSO_KEY, nome);
      this.showMessage(`Browser connesso come ${nome}`, 'success');
    } else {
      localStorage.removeItem(GIOCATORE_CONNESSO_KEY);
      this.showMessage('Browser disconnesso dal giocatore', 'info');
    }
  }

  /**
   * Azioni dispositive abilitate: senza giocatore connesso il browser resta in
   * modalità regia (tutto abilitato), altrimenti solo per il giocatore di turno
   * (o, in auto singola chiamata, per chi ha prenotato).
   */
  puoAgire(): boolean {
    if (!this.giocatoreConnesso) {
      return true;
    }
    if (this.isAutoSingolaChiamata()) {
      const prenotato = this.gameInfo?.GiocatorePrenotato;
      if (prenotato && prenotato !== '--') {
        return this.stessoGiocatore(prenotato);
      }
      return true;
    }
    const turno = this.getGiocatoreTurno();
    return !!turno && this.stessoGiocatore(turno.nome);
  }

  private stessoGiocatore(nome: string): boolean {
    return !!this.giocatoreConnesso && nome.trim().toUpperCase() === this.giocatoreConnesso.trim().toUpperCase();
  }

  getTabellone(): Tabellone | undefined {
    const tabellone = this.gameInfo?.TABELLONE;
    if (typeof tabellone === 'object' && tabellone?.frase) {
      return tabellone;
    }
    
    // Costruisce il tabellone dai campi separati
    const titolo = this.gameInfo?.['Tabellone titolo'];
    const frase = this.gameInfo?.['TabelloneInProgress'];
    
    if (titolo && frase && titolo !== '--' && frase !== '--') {
      return {
        titolo: titolo,
        frase: frase,
        consonantiFinite: this.gameInfo?.ConsonantiFinite === 'true' || this.gameInfo?.ConsonantiFinite === true,
        vocaliFinite: this.gameInfo?.VocaliFinite === 'true' || this.gameInfo?.VocaliFinite === true
      };
    }
    
    return undefined;
  }

  getGiocatoreTurno(): Giocatore | undefined {
    const giocatore = this.gameInfo?.GiocatoreTurno;
    if (typeof giocatore === 'object' && giocatore?.nome) {
      return giocatore;
    }
    
    // Se GiocatoreTurno è una stringa con il nome, cerca il giocatore nella lista
    if (typeof giocatore === 'string' && giocatore !== '--') {
      const giocatori = this.gameInfo?.Giocatori || [];
      return giocatori.find(g => g.nome.trim().toUpperCase() === giocatore.trim().toUpperCase());
    }
    
    return undefined;
  }

  addGiocatore(nome: string): void {
    this.gameService.addGiocatore(nome).subscribe({
      next: (data) => {
        this.setGameInfo(data);
        this.showMessage(`Giocatore ${nome} aggiunto!`, 'success');
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'Errore aggiunta giocatore', 'error');
      }
    });
  }

  deleteGiocatore(nome: string): void {
    this.gameService.deleteGiocatore(nome).subscribe({
      next: (data) => {
        this.setGameInfo(data);
        this.showMessage(`Giocatore ${nome} eliminato`, 'info');
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'Errore eliminazione giocatore', 'error');
      }
    });
  }

  prenota(nome: string): void {
    this.gameService.prenota(nome).subscribe({
      next: (data) => {
        this.setGameInfo(data);
        this.showMessage(`Giocatore ${nome} prenota la soluzione`, 'info');
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'Errore prenotazione giocatore', 'error');
      }
    });
  }


  resetGiocatori(): void {
    this.gameService.resetGiocatori().subscribe({
      next: (data) => {
        this.setGameInfo(data);
        this.showMessage('Tutti i giocatori sono stati resettati', 'info');
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'Errore reset giocatori', 'error');
      }
    });
  }

  initGame(): void {
    this.gameService.initGame().subscribe({
      next: (data) => {
        if (this.timerGiroRuota) {
          clearTimeout(this.timerGiroRuota);
          this.timerGiroRuota = undefined;
        }
        this.setGameInfo(data);
        this.ultimoSpicchio = undefined;
        this.spicchioAnimazione = undefined;
        this.spicchioPrecedente = undefined;
        this.spicchioSuccessivo = undefined;
        this.spicchioDopoSuccessivo = undefined;
        this.spicchioTerzoSuccessivo = undefined;
        this.giraInCorso = false;
        this.ultimaVersioneEstrazioneRuota = 0;
        this.showMessage('Gioco resettato', 'info');
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'Errore reset gioco', 'error');
      }
    });
  }

  avviaGame(nome: string): void {
    const nomeGiocatore = nome.trim() || null;
    this.gameService.avviaGame(nomeGiocatore!).subscribe({
      next: (data) => {
        this.setGameInfo(data);
        this.showMessage('Gioco avviato!', 'success');
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'Errore avvio gioco', 'error');
      }
    });
  }

  giraRuota(): void {
    this.gameService.giraRuota().subscribe({
      next: (data: GameInfo) => {
        this.avviaAnimazioneRuota(data);
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'Errore giro ruota', 'error');
      }
    });
  }

  private avviaAnimazioneRuota(data: GameInfo): void {
    const versione = data.VERSIONE_ESTRAZIONE_RUOTA ?? 0;
    if (versione && versione <= this.ultimaVersioneEstrazioneRuota) {
      return;
    }
    if (versione) {
      this.ultimaVersioneEstrazioneRuota = versione;
    }
    if (this.timerGiroRuota) {
      clearTimeout(this.timerGiroRuota);
    }

    this.setGameInfo(data);
    this.ultimoSpicchio = undefined;
    this.giraInCorso = true;
    const spicchi = data.SPICCHI?.length ? data.SPICCHI : [data.SPICCHIO];
    const indiceFinale = data.INDICE_SPICCHIO ?? 0;
    const totalePassi = passiMinimi + Math.floor(Math.random() * casualeNumeroPassi);
    let passo = 0;

    const tick = () => {
      passo++;
      // La posizione si conta a ritroso da quella finale, così la sequenza è sempre quella di SPICCHI
      const posizione = indiceFinale - totalePassi + passo;
      const spicchio = (offset: number) =>
        spicchi[((posizione + offset) % spicchi.length + spicchi.length) % spicchi.length];
      this.spicchioPrecedente = spicchio(-1);
      // All'arrivo si mostra l'esito, che può differire dallo spicchio (es. TRIPLO -> RADDOPPIA)
      this.spicchioAnimazione = passo === totalePassi ? data.SPICCHIO : spicchio(0);
      this.spicchioSuccessivo = spicchio(1);
      this.spicchioDopoSuccessivo = spicchio(2);
      this.spicchioTerzoSuccessivo = spicchio(3);
      if (passo < totalePassi) {
        const attesa = delayRuota + Math.round(Math.pow(passo / totalePassi, 2) * 1200);
        this.timerGiroRuota = setTimeout(tick, attesa);
        return;
      }
      this.timerGiroRuota = setTimeout(() => {
        this.spicchioAnimazione = undefined;
        this.spicchioPrecedente = undefined;
        this.spicchioSuccessivo = undefined;
        this.spicchioDopoSuccessivo = undefined;
        this.spicchioTerzoSuccessivo = undefined;
        this.ultimoSpicchio = data.SPICCHIO;
        this.giraInCorso = false;
        this.timerGiroRuota = undefined;
        this.showMessage(`${data.GIOCATORE_GIRO || data.GiocatoreTurno} ha ottenuto: ${data.SPICCHIO}`, 'success');
      }, 1400);
    };

    tick();
  }

  chiamaConsonante(consonante: string): void {
    const isUltimoTurno = this.gameInfo?.CategoriaManche === 'ULTIMO_TURNO';
    if (!this.ultimoSpicchio) {
      this.showMessage('Devi prima girare la ruota!', 'error');
      return;
    }

    this.gameService.chiamaConsonante(consonante, this.ultimoSpicchio).subscribe({
      next: (data: GameInfo) => {
        this.handleChiamaConsonante(data);
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'Errore chiamata consonante', 'error');
      }
    });
  }

  compraVocale(vocale: string): void {
    this.gameService.compraVocale(vocale).subscribe({
      next: (data: GameInfo) => {
        this.handleCompraVocale(data);
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'Errore acquisto vocale', 'error');
      }
    });
  }

  handleCompraVocale(data: GameInfo): void {
        this.setGameInfo(data);
        this.showMessage(`Trovate ${data.TROVATE} ${data.VOCALE}.`, 'success');
        this.ultimoSpicchio = data.SPICCHIO ?? undefined;
  }

  handleChiamaConsonante(data: GameInfo): void {
        this.setGameInfo(data);
        let ret = 'Trovate ' + data.TROVATE + ' ' + data.CONSONANTE + '.';
        if (data.PUNTI){
          ret = ret + ' Punti '+data.PUNTI;
        }
        this.showMessage(ret, 'success');
          if (data.SPICCHIO !== undefined){
            this.ultimoSpicchio = data.SPICCHIO;
          } else{
            this.ultimoSpicchio = undefined;
          }

  }

  handleSoluzione(data: GameInfo): void {
        this.setGameInfo(data);
        if (data.FINE && data.FINE === 'OK') {
          this.showMessage('🎉 FINE: ' + data.FRASE_TENTATA, 'success');
        } else {
        if (data.ESITO && data.ESITO === 'OK') {
          this.showMessage('SOLUZIONE CORRETTA: ' + data.FRASE_TENTATA, 'success');
          if (data.SPICCHIO !== undefined){
            this.ultimoSpicchio = data.SPICCHIO;
          }
        } else {
          this.showMessage('Soluzione errata: ' + data.FRASE_TENTATA, 'error');
        }
      }
        
      if (!data.SPICCHIO){
        this.ultimoSpicchio = undefined;
      }

  }

  tentaSoluzione(soluzione: string): void {
    this.gameService.tentaSoluzione(soluzione).subscribe({
      next: (data: GameInfo) => {
        this.handleSoluzione(data);
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'Errore tentativo soluzione', 'error');
      }
    });
  }

  showMessage(text: string, type: string): void {
    if (!text.trim()) {
      return;
    }
    this.lastMessage = { text, type };
    setTimeout(() => {
      this.lastMessage = undefined;
    }, 500000);
  }
}
