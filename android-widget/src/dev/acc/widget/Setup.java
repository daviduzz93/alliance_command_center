package dev.acc.widget;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.ArrayAdapter;
import android.widget.AdapterView;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Spinner;
import android.widget.TextView;
import android.view.View;
import org.json.JSONArray;

public final class Setup extends Activity {
 static final String[] LANG={"it","en","fr","es","de"};
 static final String[] THEMES={"Command","Midnight","Emerald","Sunburst","Inferno","Violet"};
 SharedPreferences p;
 int widgetId;
 @Override public void onCreate(Bundle b){super.onCreate(b);p=AccWidget.prefs(this);widgetId=getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,AppWidgetManager.INVALID_APPWIDGET_ID);render();}
 private int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
 private void label(LinearLayout form,String text,int size){
  TextView x=new TextView(this);x.setText(text);x.setTextSize(size);x.setPadding(0,dp(9),0,dp(3));form.addView(x);
 }
 interface OnPick{void set(int position);}
 private void choose(LinearLayout form,String title,String[] values,int index,OnPick f){
  label(form,title,13);Spinner field=new Spinner(this,Spinner.MODE_DROPDOWN);
  ArrayAdapter<String> a=new ArrayAdapter<>(this,android.R.layout.simple_spinner_item,values);
  a.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);field.setAdapter(a);
  field.setContentDescription(title);field.setSelection(index);form.addView(field);
  field.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener(){
   private int selection=index;
   @Override public void onItemSelected(AdapterView<?> list,View item,int pos,long id){
    if(pos==selection)return;
    selection=pos;
    f.set(pos);
   }
   @Override public void onNothingSelected(AdapterView<?> list){}
  });
 }
 private String[] options(JSONArray l,int start,int count){String[] a=new String[count];for(int i=0;i<count;i++)a[i]=AccWidget.t(l,start+i);return a;}
 private void render(){
  JSONArray l=AccWidget.locale(this);String lang=p.getString("lang","it");
  String[] add={"Aggiungi alla Home","Add to Home","Ajouter à l’accueil","Añadir a inicio","Zum Startbildschirm"};
  String[] help={"Tieni premuta la Home, apri Widget e cerca ACC Widget TEST.","Long-press Home, open Widgets and find ACC Widget TEST.","Appuie longuement sur l’accueil, puis ouvre Widgets et cherche ACC Widget TEST.","Mantén pulsado el inicio, abre Widgets y busca ACC Widget TEST.","Startbildschirm gedrückt halten, Widgets öffnen und ACC Widget TEST suchen."};
  String[] note={"Prova nativa: dati fittizi, nessun accesso ad ACC TEST e nessuna notifica reale.","Native demo: sample data, no ACC TEST access and no real notifications.","Démo native : données fictives, sans accès à ACC TEST ni notifications réelles.","Demo nativa: datos ficticios, sin acceso a ACC TEST ni notificaciones reales.","Native Demo: Beispieldaten, kein Zugriff auf ACC TEST und keine echten Benachrichtigungen."};
  int ix=0;for(int a=0;a<LANG.length;a++)if(LANG[a].equals(lang))ix=a;final int li=ix;
  ScrollView scroll=new ScrollView(this);LinearLayout form=new LinearLayout(this);
  form.setOrientation(LinearLayout.VERTICAL);form.setPadding(dp(20),dp(24),dp(20),dp(20));
  label(form,"ACC Widget TEST",23);label(form,note[li],15);
  Button b=new Button(this);b.setText(add[li]);form.addView(b);
  TextView fallback=new TextView(this);fallback.setText(help[li]);form.addView(fallback);fallback.setVisibility(View.GONE);
  b.setOnClickListener(v->{
   AppWidgetManager manager=AppWidgetManager.getInstance(this);
   boolean ok=manager.isRequestPinAppWidgetSupported()&&manager.requestPinAppWidget(new ComponentName(this,AccWidget.class),null,null);
   fallback.setVisibility(ok?View.GONE:View.VISIBLE);
  });
  choose(form,AccWidget.t(l,20),new String[]{"Italiano","English","Français","Español","Deutsch"},li,i->{p.edit().putString("lang",LANG[i]).apply();AccWidget.all(this);render();});
  choose(form,AccWidget.t(l,21),THEMES,p.getInt("theme",0),i->{p.edit().putInt("theme",i).apply();AccWidget.all(this);});
  choose(form,AccWidget.t(l,22),options(l,24,2),p.getBoolean("light",false)?1:0,i->{p.edit().putBoolean("light",i==1).apply();AccWidget.all(this);});
  choose(form,AccWidget.t(l,23),options(l,26,3),p.getInt("agenda",0),i->{p.edit().putInt("agenda",i).apply();AccWidget.all(this);});
  String[] profileLabel={"Giocatore del widget","Widget player","Joueur du widget","Jugador del widget","Spieler im Widget"};
  String[] demoPlayers=new String[AccWidget.PLAYERS.length];
  for(int i=0;i<demoPlayers.length;i++)demoPlayers[i]=AccWidget.PLAYERS[i]+" · "+AccWidget.alliance(l,i)+" · "+AccWidget.SERVERS[i];
  boolean specific=widgetId!=AppWidgetManager.INVALID_APPWIDGET_ID;
  String profileKey=specific?"profile."+widgetId:"profile.default";
  String dsKey=specific?"ds."+widgetId:"ds";
  int profile=AccWidget.profile(p,widgetId);
  choose(form,profileLabel[li],demoPlayers,profile,i->{p.edit().putInt(profileKey,i).remove(dsKey).apply();AccWidget.all(this);render();});
  choose(form,AccWidget.t(l,29),options(l,30,6),p.getInt(dsKey,p.getInt("ds",new int[]{0,3,4}[profile])),i->{p.edit().putInt(dsKey,i).apply();AccWidget.all(this);});
  scroll.addView(form);setContentView(scroll);
 }
}
