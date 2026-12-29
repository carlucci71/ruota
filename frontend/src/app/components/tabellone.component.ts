import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Tabellone, Giocatore } from '../models/game.model';

@Component({
  selector: 'app-tabellone',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="tabellone-section" *ngIf="fase !== 'FINE'">
      <div class="current-player" *ngIf="giocatoreTurno">
        <div class="player-info-row">
          <div class="turn-info" *ngIf="!isAutoSingolaChiamata">
            🎯 <strong>Turno:</strong> <span class="player-name">{{ giocatoreTurno.nome }}</span>
          </div>
          <!--
          <div class="points-info">
            💰 <strong>Punti:</strong> {{ giocatoreTurno.puntiManche }}
          </div>
          -->
          <div class="phase-info" *ngIf="fase && !isAutoSingolaChiamata">
            <strong>Fase:</strong> 
            <span class="phase-badge" [ngClass]="'phase-' + fase.toLowerCase()">
              {{ fase }}
            </span>
          </div>
          <div class="phase-info" *ngIf="tipoManche">
            <strong>Tipo Manche:</strong> 
            <span class="tipoManche-badge">
              {{ categoriaManche }} - {{ tipoManche }}
            </span>
          </div>
          <div class="phase-info" *ngIf="giocatorePrenotato">
            <strong>Giocatore prenotato:</strong> 
            <span class="tipoManche-badge">
              {{giocatorePrenotato}}
            </span>
          </div>
          <div class="phase-info" *ngIf="valoreCresce">
            <strong>Valore Cresce:</strong> 
            <span class="tipoManche-badge">
              {{ valoreCresce }}
            </span>
          </div>
          <!--
          <div class="phase-info" *ngIf="posizione !== undefined && posizione !== null">
            <strong>Posizione:</strong> 
            <span class="tipoManche-badge">
              {{ posizione }}
            </span>
          </div>
          -->
          <div class="specials-info" *ngIf="giocatoreTurno.withJolly">
            <span *ngIf="giocatoreTurno.withJolly" class="special">🃏 JOLLY</span>
          </div>
        </div>
      </div>

      <div class="points-recap" *ngIf="giocatori.length">
        <span class="player-score"
              *ngFor="let giocatore of giocatori"
              [class.turno-attivo]="isGiocatoreTurno(giocatore)">
          <strong>{{ giocatore.nome }}:</strong>
          {{ giocatore.puntiManche }}
          <span class="total-score">[{{ giocatore.puntiTotale }}]</span>
        </span>
      </div>

      <div class="game-board" *ngIf="tabellone && isTabelloneValid()">
          <div class="category">
            <strong> {{ tabellone.titolo }} </strong>
          </div>

          <div class="frase">
            <div class="frase-row" *ngFor="let row of getFraseRows()">
              <div class="word" *ngFor="let word of row">
                <div class="letter" *ngFor="let char of word.text.split(''); let i = index"
                     [class.highlighted]="isPosizione(word.startIndex + i)">
                  <span [class.revealed]="char !== '-'">
                    {{ char === '-' ? '' : char }}
                  </span>
              </div>
            </div>
          </div>

          <div class="status">
            <span class="status-item" [class.finished]="tabellone.consonantiFinite">
              🔤 Consonanti: {{ tabellone.consonantiFinite ? 'FINITE' : 'Disponibili' }}
            </span>
            <span class="status-item" [class.finished]="tabellone.vocaliFinite">
              🅰️ Vocali: {{ tabellone.vocaliFinite ? 'FINITE' : 'Disponibili' }}
            </span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .tabellone-section {
      margin-bottom: 0;
    }

    .game-board {
      background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
      padding: 16px;
      border-radius: 15px;
      box-shadow: 0 5px 20px rgba(0, 0, 0, 0.15);
    }

    .points-recap {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      flex-wrap: nowrap;
      overflow-x: auto;
      margin: 0 0 8px;
      padding: 7px 10px;
      background: rgba(255, 255, 255, 0.94);
      border-radius: 10px;
      color: #374151;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
      white-space: nowrap;
    }

    .player-score {
      padding: 0 8px;
      border-right: 1px solid #d1d5db;

      &:last-child {
        border-right: 0;
      }
    }

    .player-score.turno-attivo {
      margin: 0 2px;
      padding: 5px 10px;
      border: 2px solid #667eea;
      border-right: 2px solid #667eea;
      border-radius: 8px;
      background: #eef0ff;
      color: #303a80;
      box-shadow: 0 2px 6px rgba(102, 126, 234, 0.35);
    }

    .total-score {
      color: #667eea;
      font-weight: 700;
    }

    .category {
      text-align: center;
      font-size: 1.3em;
      color: #d35400;
      margin-bottom: 12px;
      padding: 7px 10px;
      background: rgba(255, 255, 255, 0.8);
      border-radius: 8px;
      font-weight: bold;
    }

    .frase {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      margin: 14px 0;
      min-height: 80px;
    }

    .frase-row {
      display: flex;
      justify-content: center;
      align-items: center;
      flex-wrap: wrap;
      gap: clamp(18px, 2.5vw, 32px);
      width: 100%;
      max-width: 100%;
    }

    .word {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      flex-shrink: 0;
    }

    .letter {
      --cell-size: clamp(22px, 2.2vw, 38px);
      width: var(--cell-size);
      height: calc(var(--cell-size) * 1.25);
      display: flex;
      align-items: center;
      justify-content: center;
      background: white;
      border: 3px solid #e67e22;
      border-radius: 8px;
      font-size: clamp(0.9rem, 1.5vw, 1.5rem);
      font-weight: bold;
      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
      flex-shrink: 0;
      
      span {
        color: #999;
        
        &.revealed {
          color: #2c3e50;
          animation: reveal 0.3s ease;
        }
      }
    }

    @keyframes reveal {
      0% { transform: scale(0.5); opacity: 0; }
      100% { transform: scale(1); opacity: 1; }
    }

    .letter.highlighted {
      border-color: #ffd700;
      box-shadow: 0 0 10px 3px rgba(255, 215, 0, 0.9);
      animation: pulse-posizione 1.2s ease-in-out infinite;
    }

    @keyframes pulse-posizione {
      0%, 100% { transform: scale(1); box-shadow: 0 0 10px 3px rgba(255, 215, 0, 0.9); }
      50% { transform: scale(1.12); box-shadow: 0 0 16px 5px rgba(255, 215, 0, 1); }
    }

    .status {
      display: flex;
      justify-content: space-around;
      gap: 24px;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 2px solid rgba(255, 255, 255, 0.5);
    }

    .status-item {
      padding: 8px 16px;
      background: rgba(255, 255, 255, 0.9);
      border-radius: 20px;
      font-weight: 600;
      color: #27ae60;
      
      &.finished {
        color: #e74c3c;
        text-decoration: line-through;
      }
    }

    .current-player {
      background: #667eea;
      color: white;
      padding: 10px 14px;
      border-radius: 15px;
      margin: 0 0 8px;
    }

    .player-info-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .turn-info, .points-info, .phase-info {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 1.1em;
    }

    .player-name {
      color: #ffd700;
      font-size: 1.3em;
      font-weight: bold;
    }

    .specials-info {
      display: flex;
      gap: 10px;
      
      .special {
        background: #ffd700;
        color: #333;
        padding: 5px 12px;
        border-radius: 15px;
        font-weight: bold;
        font-size: 0.9em;
      }
    }

    .phase-badge {
      display: inline-block;
      padding: 5px 15px;
      border-radius: 15px;
      font-weight: bold;
      text-transform: uppercase;
      font-size: 0.9em;
      
      &.phase-gira {
        background: #3498db;
        color: white;
      }
      
      &.phase-parla {
        background: #e74c3c;
        color: white;
      }
      
      &.phase-tenta {
        background: #f39c12;
        color: white;
      }
      
      &.phase-fine {
        background: #2ecc71;
        color: white;
      }
    }

    .tipoManche-badge {
      display: inline-block;
      padding: 5px 15px;
      border-radius: 15px;
      font-weight: bold;
      text-transform: uppercase;
      font-size: 0.9em;
      background: #3498db;
      color: white;
    }

`]
})
export class TabelloneComponent {
  @Input() tabellone?: Tabellone;
  @Input() giocatoreTurno?: Giocatore;
  @Input() giocatori: Giocatore[] = [];
  @Input() fase?: string;
  @Input() tipoManche?: string;
  @Input() categoriaManche?: string;
  @Input() giocatorePrenotato?: string;
  @Input() posizione?: number;
  @Input() valoreCresce?: string;
  @Input() isAutoSingolaChiamata = false;
  isTabelloneValid(): boolean {
    return typeof this.tabellone === 'object' && !!this.tabellone.frase;
  }

  isGiocatoreTurno(giocatore: Giocatore): boolean {
    return !this.isAutoSingolaChiamata
      && !!this.giocatoreTurno
      && giocatore.nome.trim().toUpperCase() === this.giocatoreTurno.nome.trim().toUpperCase();
  }

  getFraseRows(): { text: string; startIndex: number }[][] {
    if (!this.tabellone || typeof this.tabellone !== 'object' || !this.tabellone.frase) {
      return [];
    }

    const words = this.getWordsWithIndex();
    const rows: { text: string; startIndex: number }[][] = [];
    let currentRow: { text: string; startIndex: number }[] = [];
    let currentCount = 0;

    for (const word of words) {
      const wordLength = word.text.length;

      if (currentRow.length > 0 && currentCount + wordLength > 18) {
        rows.push(currentRow);
        currentRow = [];
        currentCount = 0;
      }

      currentRow.push(word);
      currentCount += wordLength;
    }

    if (currentRow.length > 0) {
      rows.push(currentRow);
    }

    return rows;
  }

  isPosizione(index: number): boolean {
    return this.posizione !== undefined && this.posizione !== null && this.posizione === index;
  }

  private getWordsWithIndex(): { text: string; startIndex: number }[] {
    if (!this.tabellone?.frase) {
      return [];
    }

    const words: { text: string; startIndex: number }[] = [];
    const regex = /\S+/g;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(this.tabellone.frase)) !== null) {
      words.push({ text: match[0], startIndex: match.index });
    }

    return words;
  }
}
