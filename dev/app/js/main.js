try {
    require;
    
    /*
    // FORCE show devtools to debug
    var gui = require("nw.gui");
    var win = gui.Window.get();
    win.showDevTools();
    //*/


    //*
    var dataPath=process.execPath;
    dataPath=dataPath.substr(0,dataPath.lastIndexOf("\\"));
    dataPath=dataPath.substr(0,dataPath.lastIndexOf("\\")+1)+"data\\";
    console.log(dataPath);
    //*/

    console.log("start...");
    $(function() { 
        loadConfig();
    });
} catch(e) {
    $(function() {
        init();
    });
}

// ------------------------------------------------------------------- CONFIG
// default config values
var config={
  stageWidth:1920,
  stageHeight:1080,
  fullscreen:false,
  tiempoJuego:60,
  juegos: [
      {x:10, y:10, w:300, h:300, radar:{left:0, right:0.24, top:0, bottom:1}},
      {x:320, y:10, w:300, h:300, radar:{left:0.25, right:0.49, top:0, bottom:1}},
      {x:10, y:320, w:300, h:300, radar:{left:0.5, right:0.74, top:0, bottom:1}},
      {x:320, y:320, w:300, h:300, radar:{left:0.75, right:1, top:0, bottom:1}}
  ]
};
function loadConfig() {
    console.log("load config...");
    // FIRST: load config file
    var fs=require("fs");
    fs.readFile(dataPath+"config.json", 'utf8', function (err,data) {
        if (err) {
            return console.log(err);
        } else {
            data=JSON.parse(data);
            if (data) {
                for (c in data) {
                    config[c]=data[c];
                }
                console.log("config loaded")
                // ----------------------------------- Aplicar configuracion
                var gui = require("nw.gui");
                var win = gui.Window.get();
                if (data.debug) {
                    // show devtools to debug
                    win.showDevTools();
                }

                if (config.fullscreen) {
                    win.enterFullscreen();
                } else {
                    win.leaveFullscreen();
                    win.width=config.stageWidth;
                    win.height=config.stageHeight;
                    win.setPosition("center");
                    win.setResizable(false);
                }   
            }
        }
       init();
    });
}

function saveConfig() {
    try {
    var fs=require("fs");
    fs.writeFile(dataPath+"config.json", JSON.stringify(config,null,4), 'utf8',
                 function(){console.log("config saved");});
    } catch(e) {
        
    }
}





// ------------------------------------------------------------------- INIT

var juegosObj;

function init() { 
    console.log("init...");
    //init_creston();
    
    // init radar-touch tuio client
    init_tuio();
    
    // teclado para configurar/calibrar areas de juego
    $(document).keydown(keydown);
    $(document).mousedown(mousedown);
    
    configTouch=$("#configTouch").hide();
    
    juegosObj=[];
    // iniciar areas de juego
    //var plantilla=$(juegos[0]);
    var plantilla=$("#juego").detach();
    //for (var i=0;i<juegos.length;i++) {
    //var juego=$(juegos[i]);
    for (var i=0;i<config.juegos.length;i++) {
        // duplicar plantilla de juego  
        var juego=plantilla.clone().appendTo("body");
        //$("body").append($(juego));
        //juego.appendTo(document);
        //alert("duplicado");
        
        // instancia de juego
        var juegoObj={};
        // propiedades
        juegoObj.juego=juego;
        juegoObj.gol=juego.find("#gol");
        juegoObj.gol.find("video").get(0).addEventListener("ended",function(){$(this).parent().hide();});
        juegoObj.diana=juego.find("#diana");
        juegoObj.diana.hide();
        juegoObj.dianaX=0;
        juegoObj.dianaY=0;
        juegoObj.dianaR=10;
        juegoObj.fallo=juego.find("#fallo");
        juegoObj.fallo.find("video").get(0).addEventListener("ended",function(){$(this).parent().hide();});
        juegoObj.fallo.hide();
        juegoObj.balon=juego.find("#balon");
        juegoObj.empezar=juego.find("#empezar");
        juegoObj.fin=juego.find("#fin");
        (function(juegoObj) {
            juegoObj.fin.find("video").get(0).addEventListener("ended",function(){juegoObj.marcador()});
        })(juegoObj);
        juegoObj.score=juego.find("#score");
        (function(juegoObj) {
            juegoObj.score.find("video").get(0).addEventListener("ended",function(){juegoObj.reset()});
        })(juegoObj);
        juegoObj.puntos=juego.find("#puntos");
        juegoObj.tiempo=juego.find("#tiempo");
        juegoObj.tiempoNum=0;
        juegoObj.tiempoTimer=null;
        juegoObj.golNum=0;
        juegoObj.falloNum=0;
        juegoObj.radar=config.juegos[i].radar;
        juegoObj.lastTouch=0;
        // audios
        juegoObj.audio={};
        juegoObj.audio.espera=juego.find("audio#audio_espera");
        juegoObj.audio.init=juego.find("audio#audio_init");
        juegoObj.audio.enhorabuena=juego.find("audio#audio_enhorabuena");
        juegoObj.audio.score=juego.find("audio#audio_score");
        juegoObj.audio.gol=juego.find("audio#audio_gol");
        juegoObj.audio.diana=juego.find("audio#audio_diana");
        juegoObj.audio.fallo=juego.find("audio#audio_fallo");
        juegoObj.audio.onda=juego.find("audio#audio_onda");
        
        // metodos
        juegoObj.init=JuegoInit;
        juegoObj.reset=JuegoReset;
        juegoObj.end=JuegoFin;
        juegoObj.marcador=JuegoScore;
        juegoObj.actualizarMarcador=JuegoActualizarMarcador;
        juegoObj.nuevaDiana=JuegoNuevaDiana;
        juegoObj.touch=JuegoTouch;
        juegoObj.timer=JuegoTimer;
        
        //reset
        juegoObj.init(config.juegos[i].x,config.juegos[i].y,config.juegos[i].w,config.juegos[i].h);
        
        // guardar referencia
        juegosObj.push(juegoObj);
    }
    
    // INICIAR ENRUTADO DE AUDIO
    initAudio();
}

// ------------------------------------------------------------------------------- JUEGO
function JuegoInit(x,y,w,h) {
    x=(Number(x)+Number(w)/2)+"px";
    y=(Number(y)+Number(h)/2)+"px";
    w=Number(w)+"px";
    h=Number(h)+"px";
    
    this.juego.css({left:x});
    this.juego.css({top:y});
    this.juego.css({width:w});
    this.juego.css({height:h});
    
    this.reset();
}

function JuegoReset() {
    clearInterval(this.tiempoTimer);
    this.tiempoTimer=null;
    this.golNum=this.falloNum=this.tiempoNum=0;
    this.actualizarMarcador();
    this.juego.find(".dialogo").hide();
    this.juego.find(".pagina").hide();
    this.juego.find(".bloque").hide();
    this.diana.hide();
    this.balon.hide();
    this.empezar.show();
    this.audio.espera.get(0).currentTime=0;
    this.audio.espera.get(0).play();
    this.empezar.find("video").get(0).currentTime=0;
    this.empezar.find("video").get(0).play();
}

function JuegoFin() {
    clearInterval(this.tiempoTimer);
    this.tiempoTimer=null;
    this.diana.hide();
    this.audio.diana.get(0).pause();
    this.lastTouch=(new Date()).getTime()+15000; // ignorar balones en 15"
    this.fin.show();
    this.fin.find("video").get(0).play();
    this.audio.enhorabuena.get(0).play();
}

function JuegoScore() {
    this.fin.hide();
    this.score.hide();
    this.score.find("div").html(` `+this.golNum+` / `+(this.golNum+this.falloNum));
    this.score.fadeIn(1000);
    this.audio.score.get(0).play();
    this.score.find("video").get(0).play();
    /*
    setTimeout(function(t){
        t.reset();
    },5000,this);
    //*/
}


function JuegoActualizarMarcador() {
    this.tiempo.text("TIEMPO: "+this.tiempoNum+'"');
    this.puntos.html(this.golNum+" ACIERTOS<br>"+this.falloNum+" FALLOS");
}

function JuegoNuevaDiana(t) {
    t.dianaX=((Math.random()*80)+10);
    t.dianaY=((Math.random()*80)+10);
    t.diana.fadeOut(function(){
        if (t.tiempoNum>0) {
            $(this).css({top:(t.dianaY)+"%", left:(t.dianaX)+"%"}).removeClass("fallo").removeClass("gol").fadeIn();
            t.audio.diana.get(0).currentTime=0;
            t.audio.diana.get(0).play();
            t.fallo.css({top:(t.dianaY)+"%", left:(t.dianaX)+"%"});
        }
    }); 
}

function JuegoTouch(x,y) {
    var ahora=(new Date()).getTime();
    if ((ahora-this.lastTouch)<2000) return;   // ignorar touches muy seguidos
    this.lastTouch=ahora;
    
    x=Number(x*100);
    y=Number(y*100);
    this.balon.css({top:y+"%", left:x+"%"});
    this.balon.find("video").get(0).currentTime=0;
    this.balon.find("video").get(0).play();
    this.audio.onda.get(0).currentTime=0;
    this.audio.onda.get(0).play();
    this.balon.show();//fadeOut("slow");
    
    this.audio.diana.get(0).pause();
    
    // iniciar nuevo juego
    if (this.tiempoNum==0) {
        this.juego.find(".bloque").show();
        this.juego.find(".dialogo").hide();
        this.juego.find(".pagina").hide();
        this.audio.espera.get(0).pause();
        this.tiempoNum=config.tiempoJuego;
        this.golNum=this.falloNum=0;
        this.actualizarMarcador();
        this.tiempoTimer=setInterval(this.timer,1000,this);
        this.audio.init.get(0).play();
        // retrasar nueva diana
        this.diana.hide();
        setTimeout(this.nuevaDiana, 1000, this);
    } else {
        // acertar o fallada
        if (x>this.dianaX-this.dianaR && x<this.dianaX+this.dianaR &&
            y>this.dianaY-this.dianaR && y<this.dianaY+this.dianaR) {    
                //this.diana.addClass("gol");
                this.golNum++;
                this.audio.gol.get(0).currentTime=0;
                this.audio.gol.get(0).play();
                this.gol.find("video").get(0).play();
                this.gol.fadeIn(); //.fadeOut("slow");
                 // retrasar nueva diana
                setTimeout(this.nuevaDiana, 6000, this);
        } else {
                this.diana.addClass("fallo");
                this.falloNum++;
                this.audio.fallo.get(0).currentTime=0;
                this.audio.fallo.get(0).play();
                this.diana.fadeOut();
                this.fallo.show();
                this.fallo.find("video").get(0).currentTime=0;
                this.fallo.find("video").get(0).play();
                //this.fallo.fadeIn().fadeOut("slow");
                // retrasar nueva diana
                setTimeout(this.nuevaDiana, 2000, this);
        }
        this.actualizarMarcador();
    }
}

function JuegoTimer(t) {
    t.tiempoNum--;
    t.actualizarMarcador();
    if (t.tiempoNum==0) {
        t.end();
    }
}




// ------------------------------------------------------------------------------- MOUSE (simular touch)
function mousedown(e) {
    var relX=e.clientX/window.innerWidth;
    var relY=e.clientY/window.innerHeight;
    
    touch(relX,relY);
}


// ------------------------------------------------------------------------------- TOUCH (process)
function touch(relX,relY) {
    if (!configurando) {
        for (var i=0;i<juegosObj.length;i++) {
            var juego=juegosObj[i];
            if (relX>=juego.radar.left && relX<=juego.radar.right && relY>=juego.radar.top && relY<=juego.radar.bottom) {
                var localX=(relX-juego.radar.left)/(juego.radar.right-juego.radar.left);
                var localY=(relY-juego.radar.top)/(juego.radar.bottom-juego.radar.top);
                juego.touch(localX, localY);
            }
        }
    } else {
        // configurando
        // guardar posicion de Touch
        // (para luego asignar a la zona de juego seleccionada)
        // (como top, right, bottom y/o left)
        lastTouch={x:relX, y:relY};
        configTouch.finish().css({top:(relY*100)+"%", left:(relX*100)+"%"});
        configTouch.html(`<br>x:`+relX.toFixed(3)+`<br>y:`+relY.toFixed(3));
        configTouch.show().fadeOut(3000);
    }
}

// ------------------------------------------------------------------------------- KEYDOWN
var configurando=false;
var juegoConfig=null;
var juegoConfigIndex=0;
var lastTouch={};
var configTouch=null;

function keydown(e) {
    var char=String.fromCharCode(e.which).toLocaleLowerCase();
    //console.log(e.which+" "+char);

    if (e.which==27) {  // ESC = salir
            saveConfig();
            window.close();
    }
    
    if (e.which==32) {  // CONFIGURAR
        configurando=!configurando;
        if (configurando) {
            $("body").addClass("configurando");
            for (var i=0;i<juegosObj.length;i++) juegosObj[i].reset();
            juegoConfig=null; juegoConfigIndex=-1;
            configTouch.show();
        } else {
            $("body").removeClass("configurando");
            if (juegoConfig!=null) juegoConfig.juego.removeClass("configurando");
            juegoConfig=null; juegoConfigIndex=-1;
            configTouch.hide();
            // guardar configuracion a disco
            // ... (se guarda al cerra la app : ESC)
        }
    }
    
    if (configurando) {
        var incr=1;
        if (e.shiftKey) incr=10;
        
        // seleccionar juego a configurar
        if (char=="1" || char=="2" || char=="3" || char=="4") {
            if (juegoConfig!=null) juegoConfig.juego.removeClass("configurando");
            juegoConfig=null; juegoConfigIndex=-1;
            if (char=="1") juegoConfigIndex=0;
            if (char=="2") juegoConfigIndex=1;
            if (char=="3") juegoConfigIndex=2;
            if (char=="4") juegoConfigIndex=3;
            if (juegoConfigIndex>-1) juegoConfig=juegosObj[juegoConfigIndex];
            if (juegoConfig!=null) juegoConfig.juego.addClass("configurando");
        }
        
        
        /*                
        37 - left
        38 - up
        39 - right
        40 - down
        //*/
        if (juegoConfig!=null) {
            var changed=false;
            if (e.ctrlKey) {
                // escalar area de juego
                if (e.which==37) { // left
                    config.juegos[juegoConfigIndex].w-=incr;
                    changed=true;
                }
                if (e.which==39) { // right
                    config.juegos[juegoConfigIndex].w+=incr;
                    changed=true;
                }
                if (e.which==38) { // up
                    config.juegos[juegoConfigIndex].h-=incr;
                    changed=true;
                }
                if (e.which==40) {  // down
                    config.juegos[juegoConfigIndex].h+=incr;
                    changed=true;
                }
            } else {
                // mover area de juego
                if (e.which==37) { // left
                    config.juegos[juegoConfigIndex].x-=incr;
                    changed=true;
                }
                if (e.which==39) { // right
                    config.juegos[juegoConfigIndex].x+=incr;
                    changed=true;
                }
                if (e.which==38) { // up
                    config.juegos[juegoConfigIndex].y-=incr;
                    changed=true;
                }
                if (e.which==40) {  // down
                    config.juegos[juegoConfigIndex].y+=incr;
                    changed=true;
                }
            }
            if (changed)
                juegoConfig.init(config.juegos[juegoConfigIndex].x,
                    config.juegos[juegoConfigIndex].y,
                    config.juegos[juegoConfigIndex].w,
                    config.juegos[juegoConfigIndex].h);
            
            // ajustar margenes de TouchRadar
            changed=false;
            if (char=="a") {    // left
                config.juegos[juegoConfigIndex].radar.left=lastTouch.x;
                changed=true;
            } else if (char=="d") { // right
                config.juegos[juegoConfigIndex].radar.right=lastTouch.x;
                changed=true;
            } else if (char=="w") { // top
                config.juegos[juegoConfigIndex].radar.top=lastTouch.y;
                changed=true;
            } else if (char=="s") { // bottom
                config.juegos[juegoConfigIndex].radar.bottom=lastTouch.y;
                changed=true;
            }
            if (changed) configTouch.finish().show().fadeOut(3000);
        }
    }
}


// ----------------------------------------- TUIO-NW (RADAR-TOUCH CLIENT)
function init_tuio() {
    try {
        var localIp=require("my-local-ip")();
        
        var Tuio=require("tuio-nw");
        var tuioClient=new Tuio.Client({
            host: localIp,
            port: "3333"
        });
        
        // cursor:container
        //
        // cursorId
        // sessionId
        // xPos
        // yPos
        // currentTime
        // startTime
        // xSpeed
        // ySpeed
        // motionSpeed
        // motionAccel
        // state
        // path [{ttime, xp, yp}]
        
        function tuioCursor(cursor) {
            //console.log("tuio cursor: "+cursor.xPos+", "+cursor.yPos);
            touch(cursor.xPos, cursor.yPos);
        };
        
        tuioClient.on("addTuioCursor", tuioCursor);
        tuioClient.on("updateTuioCursor", function(cursor) {
           if (configurando) tuioCursor(cursor); 
        });
        
        tuioClient.listen();
        
    } catch(e) {
        console.log("Error iniciando cliente TUIO: "+e.message);
    }
}


/*
function iniciar() {
    keydown({which:32});
}
function detener() {
    keydown({which:32});
}
function salir() {
    keydown({which:27});
}
//*/


/*
// ----------------------------------------- NFC // Creston Server
function init_creston() {
    try {
        var net = require('net');

        const exec = require('child_process').exec;
        var server = net.createServer(function(socket) {  
            //socket.write("HELLO");
            var command="";
            var receiving=false;
            socket.on("data",function(data){
                //console.log("Data received: "+data);
                if (data=='(') {
                    receiving=true;
                    command="";
                } else if (receiving) {
                    if (data!=')') {
                        command+=data;
                    } else {
                        console.log("ejecutar comando: "+command);
                        if (command.toLocaleUpperCase()=="PLAY") {
                            iniciar();
                        } else if (command.toLocaleUpperCase()=="STOP") {
                            detener();
                        } else if (command.toLocaleUpperCase()=="OFF") {   
                            exec("shutdown -t 0 -s -f");
                        } else if (command.toLocaleUpperCase()=="RESET") {
                            exec("shutdown -t 0 -r -f");
                        } else if (command.toLocaleUpperCase()=="CLOSE") {
                            //window.close();
                            salir();
                        }
                        // finalizar comando
                        command="";
                        receiving=false;
                    }
                }
            });
        });

        server.on("error", function(e) {
            alert("ERROR CONECTANDO CON CRESTON\n"+e);   
        });

        server.listen(10000, '127.0.0.1');
    } catch(e) {};
}
//*/


// --------------------------------------------------- Audio 5.1
var videoEspera, videoJuego, agua1, agua2, agua3;
var silence;
function initAudio() {
        /*
            5.1	    0: L: left
                    1: R: right
                    2: LFE: subwoofer
                    3: C: center
                    4: SL: surround left (rear left)
                    5: SR: surround right (rear right)
        //*/
        var salidaJuego=[0,1,4,5]; // left, right, sleft, sright
        var salidaAmbienteL=2;  // subswofer
        var salidaAmbienteR=3;  // center
    
    var context = new AudioContext();
    
    if (context.destination.maxChannelCount<6) {
        alert("ERROR DE AUDIO: No hay salida 5.1");
        salidaJuego=[0,0,0,0];  // todos los juegos al canal izquierdo
        salidaAmbienteL=salidaAmbienteR=1;  // todos los ambientes al derecho
    } else {
        context.destination.channelCount=6;
    }
    
    var merger=context.createChannelMerger(6);
    // merger ignora entradas no alimentadas: alimentar todas al menos con silencio
    silence=context.createBufferSource();
    for (var i=0;i<context.destination.channelCount;i++) silence.connect(merger,0,i);
    
    
    
    
    // ORIGENES DE SONIDO
    for (var i=0;i<juegosObj.length;i++) {
        // capturar sus sonidos
        var audioEspera=context.createMediaElementSource(juegosObj[i].audio.espera.get(0));
        var audioInit=context.createMediaElementSource(juegosObj[i].audio.init.get(0));
        var audioGol=context.createMediaElementSource(juegosObj[i].audio.gol.get(0));
        var audioFallo=context.createMediaElementSource(juegosObj[i].audio.fallo.get(0));
        var audioOnda=context.createMediaElementSource(juegosObj[i].audio.onda.get(0));
        var audioDiana=context.createMediaElementSource(juegosObj[i].audio.diana.get(0));
        var audioEnhorabuena=context.createMediaElementSource(juegosObj[i].audio.enhorabuena.get(0));
        var audioScore=context.createMediaElementSource(juegosObj[i].audio.score.get(0));
        // todos sus audio a un mismo canal (el que le corresponda al juego)
        audioConnectTo(audioEspera, merger, salidaJuego[i]);
        audioConnectTo(audioInit, merger, salidaJuego[i]);
        audioConnectTo(audioGol, merger, salidaJuego[i]);
        audioConnectTo(audioFallo, merger, salidaJuego[i]);
        audioConnectTo(audioOnda, merger, salidaJuego[i]);
        audioConnectTo(audioDiana, merger, salidaJuego[i]);
        audioConnectTo(audioEnhorabuena, merger, salidaJuego[i]);
        audioConnectTo(audioScore, merger, salidaJuego[i]);
    }
    
    /*
    // ORIGEN DE SONIDO AMBIENTE
    var audioAmbiente=context.createMediaElementSource($("#aduio_ambiente").get(0));    
    // altavoces de ambiente
    audioConnectTo(audioAmbiente, merger, salidaAmbienteL, salidaAmbienteR);    
    audioConnectTo(audioAmbiente, merger, salidaAmbienteL, salidaAmbienteR);
    //*/
    
    // conectar salida final
    merger.connect(context.destination);
    
}

function audioConnectTo(input, output, outL, outR) {
    if (!input) return;
    if (!output) return;
    if (outL==undefined) outL=0;
    if (outR==undefined) outR=outL;
    var splitter=output.context.createChannelSplitter(2);
        input.connect(splitter);
        splitter.connect(output,0,outL);
        splitter.connect(output,1,outR);
}


