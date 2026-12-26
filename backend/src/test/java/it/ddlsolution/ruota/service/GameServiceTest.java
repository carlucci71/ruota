package it.ddlsolution.ruota.service;

import it.ddlsolution.ruota.dto.Giocatore;
import it.ddlsolution.ruota.dto.Tabellone;
import it.ddlsolution.ruota.util.Utility;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Field;

import static org.junit.jupiter.api.Assertions.assertEquals;

class GameServiceTest {

    @Test
    void soluzioneUltimaManchePreservaPuntiTotaleDegliAltriGiocatori() throws Exception {
        GameService game = new GameService(new Utility());
        game.resetGiocatori();
        game.reset();

        Giocatore gimmi = game.getGiocatori().stream()
                .filter(giocatore -> giocatore.getNome().equalsIgnoreCase("GIMMI"))
                .findFirst()
                .orElseThrow();
        Giocatore bubu = game.getGiocatori().stream()
                .filter(giocatore -> giocatore.getNome().equalsIgnoreCase("BUBU"))
                .findFirst()
                .orElseThrow();

        gimmi.setPuntiTotale(3000);
        gimmi.setPuntiManche(2000);
        bubu.setPuntiTotale(4500);
        bubu.setPuntiManche(1000);

        Field progMancheCorrente = GameService.class.getDeclaredField("progMancheCorrente");
        progMancheCorrente.setAccessible(true);
        progMancheCorrente.set(game, game.getManches().size() - 1);
        Field giocatoreIniziaManche = GameService.class.getDeclaredField("giocatoreIniziaManche");
        giocatoreIniziaManche.setAccessible(true);
        giocatoreIniziaManche.set(game, gimmi);

        game.setGiocatoreTurno("GIMMI");
        game.setTabelloneTurno(new Tabellone("TEST,PROVA"));

        game.soluzione("PROVA");

        assertEquals(5000, gimmi.getPuntiTotale());
        assertEquals(4500, bubu.getPuntiTotale());
        assertEquals(0, gimmi.getPuntiManche());
        assertEquals(0, bubu.getPuntiManche());
    }
}
