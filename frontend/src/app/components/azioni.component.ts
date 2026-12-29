import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Giocatore } from '../models/game.model';

@Component({
  selector: 'app-azioni',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="azioni-section">
      <div class="action-group" *ngIf="canPlay && ((fase === 'GIRA' && isAutoSingolaChiamata) || (fase === 'TENTA' && tentaTimerAttivo))">
        <div class="flex-column">
          <h2  *ngIf="giocatori && giocatori.length > 0 && 
            fase === 'GIRA' && isAutoSingolaChiamata && timerAttivo">
            PRENOTATI PER DARE LA SOLUZIONE
          </h2>
          <div class="players-list" *ngIf="giocatori && giocatori.length > 0 && 
          fase === 'GIRA' && isAutoSingolaChiamata && timerAttivo">
            <span class="player-card" *ngFor="let giocatore of giocatoriPrenotabili">
              <button class="btn-danger btn-small" (click)="provaSoluzioneAutoChiamata(giocatore.nome)">
                {{ giocatore.nome }}
              </button>
            </span>
          </div>

          <button 
            class="btn-primary btn-large" 
            *ngIf="fase === 'GIRA' && isAutoSingolaChiamata && !timerAttivo"
            [disabled]="!puoAgire"
            (click)="startTimer()">
            ▶️ RIPRENDI TIMER
          </button>
              <div *ngIf="fase === 'TENTA' && tentaTimerAttivo">
    <div class="tenta-timer" *ngIf="fase === 'TENTA' && tentaTimerAttivo">
      <div class="tenta-countdown-text">
        ⏳ {{ tentaCountdown }}s per dare la soluzione!
      </div>
      <button class="btn-warning btn-small" (click)="daiSoluzione()" [disabled]="!puoAgire">
        💡 DO LA SOLUZIONE
      </button>
    </div>
      </div>
      </div>
      </div>
      <div class="solution-row" *ngIf="!giraInCorso && canPlay && puoAgire && !tentaTimerAttivo && !timerAttivo && (!isUltimoTurnoGiraGimmi && (fase === 'GIRA' || tipoManche === 'DOPO_CAMPANELLA') || fase === 'TENTA' || (isUltimoTurnoGiraGimmi && fase === 'PARLA')) && (!isAutoSingolaChiamata || (giocatorePrenotato && giocatorePrenotato !== '--'))">
        <div class="flex-row">
          <input 
            type="text" 
            [(ngModel)]="soluzione" 
            [disabled]="!puoAgire"
            placeholder="Scrivi la soluzione completa">
          <button 
            class="btn-success btn-success" 
            (click)="tentaSoluzione()"
            [disabled]="!puoAgire || !soluzione || (fase === 'TENTA' && !tentaTimerAttivo && tentaCountdown === 0)">
            🎯 RISOLVI
          </button>
        </div>
      </div>

      <div class="spin-result" [class.in-animazione]="giraInCorso"
           *ngIf="(spicchioAnimazione !== undefined || ultimoSpicchio !== undefined) && (fase === 'GIRA' || giraInCorso)">
        <div class="spicchi-ticker" *ngIf="giraInCorso; else risultatoFinale">
          <span class="spicchio-laterale">{{ spicchioPrecedente ?? '·' }}</span>
          <span class="spicchio-value">{{ spicchioAnimazione }}</span>
          <span class="spicchio-laterale">{{ spicchioSuccessivo ?? '·' }}</span>
          <span class="spicchio-laterale spicchio-futuro">{{ spicchioDopoSuccessivo ?? '·' }}</span>
          <span class="spicchio-laterale spicchio-futuro-lontano">{{ spicchioTerzoSuccessivo ?? '·' }}</span>
        </div>
        <ng-template #risultatoFinale>
          <span class="spicchio-value">{{ ultimoSpicchio }}</span>
        </ng-template>
      </div>

      <div class="action-group" *ngIf="canPlay && fase === 'GIRA' && puoAgire && !isAutoSingolaChiamata && tipoManche !== 'DOPO_CAMPANELLA'">
        <h3>Gira la Ruota</h3>
        <div class="flex-row">
          <button 
            class="btn-primary btn-large" 
            [disabled]="!puoAgire || giraInCorso"
            (click)="gira()">
            🎰 {{ giraInCorso ? 'LA RUOTA GIRA...' : testoGiraRuota }}
          </button>
        </div>
      </div>

      <div class="spin-result standalone-spin-result" [class.in-animazione]="giraInCorso" *ngIf="(spicchioAnimazione !== undefined || ultimoSpicchio !== undefined) && fase !== 'FINE' && fase !== 'GIRA' && !giraInCorso">
        <div class="spicchi-ticker" *ngIf="giraInCorso; else risultatoStandaloneFinale">
          <span class="spicchio-laterale">{{ spicchioPrecedente ?? '·' }}</span>
          <span class="spicchio-value">{{ spicchioAnimazione }}</span>
          <span class="spicchio-laterale">{{ spicchioSuccessivo ?? '·' }}</span>
          <span class="spicchio-laterale spicchio-futuro">{{ spicchioDopoSuccessivo ?? '·' }}</span>
          <span class="spicchio-laterale spicchio-futuro-lontano">{{ spicchioTerzoSuccessivo ?? '·' }}</span>
        </div>
        <ng-template #risultatoStandaloneFinale>
          <span class="spicchio-value">{{ ultimoSpicchio }}</span>
        </ng-template>
      </div>

      <div class="action-group" *ngIf="!giraInCorso && canPlay && isFase('PARLA') && puoAgire && !isAutoSingolaChiamata">
        <h3>Chiama Consonante</h3>
        <div class="vowels-grid">
          <button 
            *ngFor="let c of consonanti"
            class="btn-warning vowel-btn" 
            [disabled]="!puoAgire"
            (click)="chiamaConsonante(c)">
            {{ c }}
          </button>
        </div>
      </div>

      <div class="action-group" *ngIf="!giraInCorso && canPlay && (fase === 'GIRA' || (isUltimoTurnoGiraGimmi && fase === 'PARLA')) && puoAgire && !isAutoSingolaChiamata && !isGimmiGiraRuota">
        <h3>Compra Vocale</h3>
        <div class="vowels-grid">
          <button 
            *ngFor="let v of vocali"
            class="btn-warning vowel-btn" 
            [disabled]="!puoAgire"
            (click)="compraVocale(v)">
            {{ v }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .azioni-section {
      margin-bottom: 0;
    }

    .action-group {
      background: #f8f9fa;
      padding: 14px;
      border-radius: 12px;
      margin-bottom: 8px;
      border: 2px solid #e9ecef;

      h3 {
        color: #495057;
        font-size: 1.1em;
        margin-bottom: 10px;
        text-align: left;
      }
    }

    .flex-row {
      display: flex;
      gap: 10px;
      align-items: center;
      
      input {
        flex: 1;
      }
    }

    .solution-row {
      padding-top: 6px;
      margin-bottom: 8px;
    }

    .flex-column {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .players-list {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }

    .btn-large {
      font-size: 1.2em;
      padding: 15px 30px;
      width: 100%;
    }

    .vowels-grid {
      display: grid;
      grid-template-columns: repeat(21, 1fr);
      gap: 8px;
    }

    .vowel-btn {
      font-size: 0.8em;
      padding: 5px;
      aspect-ratio: 1;
    }


    .spin-result {
      margin: 8px 0;
      padding: 10px 15px;
      background: linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 100%);
      border-radius: 10px;
      text-align: center;
      font-size: 1.3em;
      animation: pulse 0.5s ease;

      &.in-animazione {
        overflow: hidden;
        animation: ruota-ticker 0.6s linear infinite;
      }

      .spicchi-ticker {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        align-items: center;
        gap: 16px;
        min-height: 42px;
      }

      .spicchio-laterale {
        color: rgba(214, 48, 49, 0.45);
        font-size: 0.8em;
        font-weight: 700;
      }

      .spicchio-futuro {
        font-size: 0.6em;
        opacity: 0.75;
      }

      .spicchio-futuro-lontano {
        font-size: 0.45em;
        opacity: 0.5;
      }

      .spicchi-ticker .spicchio-value,
      .spicchi-ticker .spicchio-laterale {
        animation: scorri-spicchio 0.6s ease-out;
      }
      
      .spicchio-value {
        color: #d63031;
        font-weight: bold;
        font-size: 1.4em;
        margin-left: 0;
      }
    }

    .tenta-timer {
      margin-bottom: 10px;
      padding: 10px 15px;
      background: linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 100%);
      border-radius: 10px;
      text-align: center;
      font-weight: bold;
      font-size: 1.1em;
      color: #d63031;

      .tenta-countdown-text {
        margin-bottom: 6px;
      }

      button {
        display: block;
        margin: 0 auto;
      }
    }

    @keyframes pulse {
      0% { transform: scale(0.95); }
      50% { transform: scale(1.05); }
      100% { transform: scale(1); }
    }

    @keyframes ruota-ticker {
      0% { filter: brightness(0.9); transform: translateY(2px); }
      50% { filter: brightness(1.12); transform: translateY(-2px); }
      100% { filter: brightness(0.9); transform: translateY(2px); }
    }

    @keyframes scorri-spicchio {
      0% { opacity: 0.35; transform: translateX(20px); }
      100% { opacity: 1; transform: translateX(0); }
    }

    @media (max-width: 768px) {
      .vowels-grid {
        grid-template-columns: repeat(9, 1fr);
      }
    }
  `]
})
export class AzioniComponent {
  @Input() giocatori: Giocatore[] = [];
  @Input() giocatoreTurno?: string;
  @Input() fase?: string;
  @Input() canPlay = false;
  @Input() ultimoSpicchio?: string | number;
  @Input() spicchioAnimazione?: string | number;
  @Input() spicchioPrecedente?: string | number;
  @Input() spicchioSuccessivo?: string | number;
  @Input() spicchioDopoSuccessivo?: string | number;
  @Input() spicchioTerzoSuccessivo?: string | number;
  @Input() giraInCorso = false;
  @Input() tipoManche?: string;
  @Input() categoriaManche?: string;
  @Input() modalitaUltimoTurno?: string;
  @Input() giocatorePrenotato?: string;
  @Input() timerAttivo = false;
  @Input() isAutoSingolaChiamata = false;
  @Input() tentaCountdown?: number;
  @Input() tentaTimerAttivo = false;
  /** Il giocatore associato a questo browser (nessuno = modalità regia). */
  @Input() giocatoreConnesso?: string;
  @Input() puoAgire = true;

  @Output() onGira = new EventEmitter<void>();
  @Output() onConsonante = new EventEmitter<string>();
  @Output() onVocale = new EventEmitter<string>();
  @Output() onSoluzione = new EventEmitter<string>();
  @Output() onStopTimer = new EventEmitter<void>();
  @Output() onStartTimer = new EventEmitter<void>();
  @Output() onPrenota = new EventEmitter<string>();
  @Output() onDaiSoluzione = new EventEmitter<void>();

  soluzione = '';
  vocali = ['A', 'E', 'I', 'O', 'U'];
  consonanti = ['B', 'C', 'D', 'F', 'G', 'H', 'L', 'M', 'N', 'P', 'Q', 'R', 'S', 'T', 'V', 'Z', 'J', 'K', 'W', 'X', 'Y'];

  /** Con un giocatore connesso ci si può prenotare solo per lui. */
  get giocatoriPrenotabili(): Giocatore[] {
    if (!this.giocatoreConnesso) {
      return this.giocatori;
    }
    return this.giocatori.filter(g => g.nome.toUpperCase() === this.giocatoreConnesso!.toUpperCase());
  }

  get isUltimoTurno(): boolean {
    return this.categoriaManche === 'ULTIMO_TURNO';
  }

  get isUltimoTurnoGiraGimmi(): boolean {
    return this.isUltimoTurno && this.modalitaUltimoTurno === 'GIRA_GIMMI';
  }

  get testoGiraRuota(): string {
    if (this.isUltimoTurno) {
      return this.isUltimoTurnoGiraGimmi
        ? 'GIMMI GIRA LA RUOTA'
        : `${this.giocatoreTurno || 'GIOCATORE'} GIRA LA RUOTA`;
    }
    return 'GIRA LA RUOTA';
  }

  get isGimmiGiraRuota(): boolean {
    return this.isUltimoTurnoGiraGimmi && this.fase === 'GIRA';
  }

  isFase(fase: string): boolean {
    return this.fase === fase;
  }

  gira(): void {
    this.onGira.emit();
  }

  chiamaConsonante(consonante: string): void {
    /*
    if (this.consonante && this.isConsonante(this.consonante)) {
      this.onConsonante.emit(this.consonante);
      this.consonante = '';
    }
      */
    this.onConsonante.emit(consonante);
  }

  compraVocale(vocale: string): void {
    //if (confirm(`Vuoi comprare la vocale ${vocale}? (Costa 500 punti)`)) 
    {
      this.onVocale.emit(vocale);
    }
  }

  tentaSoluzione(): void {
    if (this.soluzione) {
      this.onSoluzione.emit(this.soluzione);
      this.soluzione = '';
      if (!this.isUltimoTurnoGiraGimmi) {
        this.startTimer();
      }
    }
  }

  stopTimer(): void {
    this.onStopTimer.emit();
  }

  startTimer(): void {
    this.onStartTimer.emit();
  }

  provaSoluzioneAutoChiamata(nome: string): void {
    this.stopTimer();
    this.onPrenota.emit(nome);
  }

  daiSoluzione(): void {
    if (this.isUltimoTurnoGiraGimmi) {
      return;
    } else {
      this.onDaiSoluzione.emit();
    }
  }

}
