package it.ddlsolution.ruota.service;

import it.ddlsolution.ruota.dto.Giocatore;
import it.ddlsolution.ruota.dto.Tabellone;
import it.ddlsolution.ruota.util.Utility;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Field;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;

class GameServiceTest {

    private static void setPrivateField(GameService game, String fieldName, Object value) throws Exception {
        Field field = GameService.class.getDeclaredField(fieldName);
        field.setAccessible(true);
        field.set(game, value);
    }

    private static Giocatore getGiocatore(GameService game, String nome) {
        return game.getGiocatori().stream()
                .filter(giocatore -> giocatore.getNome().equalsIgnoreCase(nome))
                .findFirst()
                .orElseThrow();
    }

    @Test
    void ultimaMancheIniziaConLaChiamataDellaConsonante() throws Exception {
        GameService game = new GameService(new Utility());
        game.resetGiocatori();
        game.reset();
        game.setTabelloni(List.of(new Tabellone("TEST,PIPA")));
        setPrivateField(game, "progMancheCorrente", game.getManches().size() - 1);

        game.avvia("GIMMI");

        assertEquals(GameService.Fase.GIRA, game.getFase());
    }

    @Test
    void dopoLaConsonanteDellUltimaMancheSiPassaAllaSoluzione() throws Exception {
        GameService game = new GameService(new Utility());
        game.resetGiocatori();
        game.reset();
        game.setTabelloni(List.of(new Tabellone("TEST,PIPA")));
        setPrivateField(game, "progMancheCorrente", game.getManches().size() - 1);

        game.avvia("GIMMI");
        game.gira("500");
        Giocatore gimmi = getGiocatore(game, "GIMMI");
        gimmi.setPuntiManche(0);
        Map<String, Object> esito = game.chiamaConsonante('P', 500);

        assertEquals(GameService.Fase.TENTA, game.getFase());
        assertEquals(1000, gimmi.getPuntiManche());
        assertEquals(1000, esito.get("PUNTI"));
    }

    @Test
    void compraVocaleDellUltimaManchePassaSubitoAllaSoluzione() throws Exception {
        GameService game = new GameService(new Utility());
        game.resetGiocatori();
        game.reset();
        game.setTabelloni(List.of(
                    new Tabellone("TEST,PIPA"),
                    new Tabellone("ALTRO,PROVA")
        ));
        setPrivateField(game, "progMancheCorrente", game.getManches().size() - 1);

        game.avvia("GIMMI");
        game.gira("500");
        Giocatore gimmi = getGiocatore(game, "GIMMI");
        gimmi.setPuntiManche(500);

        game.compraVocale('A');

        assertEquals(GameService.Fase.TENTA, game.getFase());
    }

    @Test
    void consonanteZeroNellUltimaManchePassaAlGiocatoreSuccessivo() throws Exception {
        GameService game = new GameService(new Utility());
        game.resetGiocatori();
        game.reset();
        game.setTabelloni(List.of(
                new Tabellone("TEST,PIPA"),
                new Tabellone("ALTRO,PROVA")
        ));
        setPrivateField(game, "progMancheCorrente", game.getManches().size() - 1);

        game.avvia("GIMMI");
        game.gira("500");

        Map<String, Object> esito = game.chiamaConsonante('Z', 500);

        assertEquals(0, esito.get("TROVATE"));
        assertEquals(GameService.Fase.PARLA, game.getFase());
        assertEquals("BUBU", game.getGiocatoreTurno().getNome());
    }

    @Test
    void vocaleZeroNellUltimaManchePassaAlGiocatoreSuccessivo() throws Exception {
        GameService game = new GameService(new Utility());
        game.resetGiocatori();
        game.reset();
        game.setTabelloni(List.of(new Tabellone("TEST,XZZ")));
        setPrivateField(game, "progMancheCorrente", game.getManches().size() - 1);

        game.avvia("GIMMI");
        game.gira("500");
        Giocatore gimmi = getGiocatore(game, "GIMMI");
        gimmi.setPuntiManche(500);

        Map<String, Object> esito = game.compraVocale('A');

        assertEquals(0, esito.get("TROVATE"));
        assertEquals(GameService.Fase.PARLA, game.getFase());
        assertEquals("BUBU", game.getGiocatoreTurno().getNome());
    }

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

    @Test
    void tripletePrimaMancheAssegnaMilleAlTotale() throws Exception {
        GameService game = new GameService(new Utility());
        game.resetGiocatori();
        game.reset();

        Giocatore gimmi = getGiocatore(game, "GIMMI");
        GameService.Manche mancheTriplete = game.getManches().get(8);
        mancheTriplete.setCategoriaManche(GameService.CategoriaManche.TRIPLETE);
        mancheTriplete.setTipoManche(GameService.TipoManche.SUPER_FAST);
        mancheTriplete.setMancheTriplete(1);
        setPrivateField(game, "progMancheCorrente", 8);
        setPrivateField(game, "giocatoreIniziaManche", gimmi);
        setPrivateField(game, "nomeGiocatorePrenotato", "GIMMI");
        game.setTabelloneTurno(new Tabellone("TEST,PROVA"));

        game.soluzione("PROVA");

        assertEquals(1000, gimmi.getPuntiTotale());
        assertEquals(1000, gimmi.getPuntiManche());
    }

    @Test
    void tripleteVincitoreSempreLoStessoRiceveCimila() throws Exception {
        GameService game = new GameService(new Utility());
        game.resetGiocatori();
        game.reset();

        Giocatore gimmi = getGiocatore(game, "GIMMI");
        gimmi.setPuntiTotale(2000);
        GameService.Manche mancheTriplete = game.getManches().get(8);
        mancheTriplete.setCategoriaManche(GameService.CategoriaManche.TRIPLETE);
        mancheTriplete.setTipoManche(GameService.TipoManche.SUPER_FAST);
        mancheTriplete.setMancheTriplete(3);
        setPrivateField(game, "progMancheCorrente", 8);
        setPrivateField(game, "giocatoreIniziaManche", gimmi);
        setPrivateField(game, "nomeGiocatorePrenotato", "GIMMI");
        Map<Giocatore, Integer> conteggio = new HashMap<>();
        conteggio.put(gimmi, 2);
        setPrivateField(game, "contaTriplete", conteggio);
        game.setTabelloneTurno(new Tabellone("TEST,PROVA"));

        game.soluzione("PROVA");

        assertEquals(5000, gimmi.getPuntiTotale());
        assertEquals(0, gimmi.getPuntiManche());
    }

    @Test
    void tripleteVincitoriDiversiRicevonoMilleCiascuno() throws Exception {
        GameService game = new GameService(new Utility());
        game.resetGiocatori();
        game.reset();

        Giocatore gimmi = getGiocatore(game, "GIMMI");
        Giocatore bubu = getGiocatore(game, "BUBU");
        gimmi.setPuntiTotale(1000);
        bubu.setPuntiTotale(1000);
        GameService.Manche mancheTriplete = game.getManches().get(8);
        mancheTriplete.setCategoriaManche(GameService.CategoriaManche.TRIPLETE);
        mancheTriplete.setTipoManche(GameService.TipoManche.SUPER_FAST);
        mancheTriplete.setMancheTriplete(3);
        setPrivateField(game, "progMancheCorrente", 8);
        setPrivateField(game, "giocatoreIniziaManche", gimmi);
        setPrivateField(game, "nomeGiocatorePrenotato", "GIMMI");
        Map<Giocatore, Integer> conteggio = new HashMap<>();
        conteggio.put(gimmi, 1);
        conteggio.put(bubu, 1);
        setPrivateField(game, "contaTriplete", conteggio);
        game.setTabelloneTurno(new Tabellone("TEST,PROVA"));

        game.soluzione("PROVA");

        assertEquals(2000, gimmi.getPuntiTotale());
        assertEquals(1000, bubu.getPuntiTotale());
        assertEquals(0, gimmi.getPuntiManche());
        assertEquals(0, bubu.getPuntiManche());
    }
}
