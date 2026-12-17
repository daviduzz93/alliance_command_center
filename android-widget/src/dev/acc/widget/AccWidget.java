package dev.acc.widget;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Calendar;
import java.util.Locale;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONArray;
import org.json.JSONObject;

public final class AccWidget extends AppWidgetProvider {
 static final String TOGGLE="dev.acc.widget.TOGGLE", TICK="dev.acc.widget.TICK";
 static final long SPAN=25*60_000L;
 static final int[] ACCENTS={0xFFFF8A24,0xFF529DFF,0xFF49C993,0xFFF2C94C,0xFFFF5A5F,0xFFB18AFF};
 static final int[] PILLS={R.drawable.pill_command,R.drawable.pill_midnight,R.drawable.pill_emerald,R.drawable.pill_sunburst,R.drawable.pill_inferno,R.drawable.pill_violet};
 static final int[] EVENT_MINUTES={690,840,960,1110};
 static final String[] EVENT_TIMES={"11:30","14:00","16:00","18:30"};
 static JSONObject words;
 static final String[] PLAYERS={"Nova","Orione","Vega"};
 static final String[] SERVERS={"#2010","#2010","#2042"};
 static String alliance(JSONArray l,int p){return p==2?t(l,2).replace("Aurora","Orion"):t(l,2);}
 static int profile(SharedPreferences p,int widgetId){return Math.max(0,Math.min(PLAYERS.length-1,p.getInt("profile."+widgetId,p.getInt("profile.default",0))));}
 static SharedPreferences prefs(Context c){return c.getSharedPreferences("widget-demo",Context.MODE_PRIVATE);}
 static JSONArray locale(Context c){
  if(words==null){
   try(InputStream s=c.getResources().openRawResource(R.raw.lang);ByteArrayOutputStream b=new ByteArrayOutputStream()){
    byte[] chunk=new byte[4096];int n;while((n=s.read(chunk))!=-1)b.write(chunk,0,n);
    words=new JSONObject(b.toString(StandardCharsets.UTF_8.name()));
   }catch(Exception e){throw new IllegalStateException("Missing widget labels",e);}
  }
  JSONArray t=words.optJSONArray(prefs(c).getString("lang","it"));return t!=null?t:words.optJSONArray("it");
 }
 static String t(JSONArray a,int i){return a.optString(i,"");}
 static PendingIntent broadcast(Context c,String action,int id){
  return PendingIntent.getBroadcast(c,id,new Intent(c,AccWidget.class).setAction(action)
   .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,id),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
 }
 static void all(Context c){
  AppWidgetManager manager=AppWidgetManager.getInstance(c);
  int[] ids=manager.getAppWidgetIds(new ComponentName(c,AccWidget.class));
  for(int id:ids) draw(c,manager,id);
  if(ids.length>0)schedule(c);
 }
 static long base(Context c){
  SharedPreferences p=prefs(c);long v=p.getLong("base",0);
  if(v!=0&&v<=System.currentTimeMillis())return v;
  v=System.currentTimeMillis()-60_000;p.edit().putLong("base",v).apply();return v;
 }
 static long remaining(Context c){return SPAN-(System.currentTimeMillis()-base(c))%SPAN;}
 static int timerColor(long remaining){
  return remaining<=SPAN*.15?0xFFFF4D58:remaining<=SPAN*.50?0xFFFFAD32:0xFF23D982;
 }
 static void schedule(Context c){
  long remaining=remaining(c),threshold=remaining>SPAN*.50?SPAN/2:remaining>SPAN*.15?SPAN*15/100:0;
  AlarmManager alarms=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);
  // Best effort, deliberately no exact-alarm permission for a demo color.
  alarms.set(AlarmManager.ELAPSED_REALTIME,SystemClock.elapsedRealtime()+Math.max(1000,remaining-threshold+100),broadcast(c,TICK,0));
 }
 static void draw(Context c,AppWidgetManager m,int id){
  SharedPreferences p=prefs(c);JSONArray l=locale(c);
  RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.widget);
  boolean light=p.getBoolean("light",false);
  int theme=Math.max(0,Math.min(5,p.getInt("theme",0)));
  int ink=light?0xFF20242B:0xFFF4F4F4,muted=light?0xFF525C68:0xFFBCBCBC,accent=ACCENTS[theme];
  v.setInt(R.id.panel,"setBackgroundResource",light?R.drawable.panel_light:R.drawable.panel);
  v.setTextColor(R.id.heading,0xFF181310);v.setInt(R.id.heading,"setBackgroundResource",PILLS[theme]);
  int profile=profile(p,id);
  v.setTextViewText(R.id.alliance,alliance(l,profile));v.setTextColor(R.id.alliance,ink);v.setTextColor(R.id.demo,muted);
  v.setTextViewText(R.id.player,PLAYERS[profile]+" · "+SERVERS[profile]);v.setTextColor(R.id.player,muted);
  v.setContentDescription(R.id.identity,alliance(l,profile)+", "+PLAYERS[profile]+", "+SERVERS[profile]);
  v.setImageViewResource(R.id.calendarLine,light?R.drawable.line_light:R.drawable.line_dark);
  v.setImageViewResource(R.id.dsLine,light?R.drawable.line_light:R.drawable.line_dark);
  v.setTextViewText(R.id.race,t(l,3));v.setTextColor(R.id.race,muted);
  int phase=(int)(((System.currentTimeMillis()-base(c))/SPAN)%3);
  v.setTextViewText(R.id.phase,t(l,4+phase));v.setTextColor(R.id.phase,ink);
  v.setTextViewText(R.id.nextPhase,t(l,7)+" "+t(l,4+(phase+1)%3));v.setTextColor(R.id.nextPhase,muted);
  long rem=remaining(c);v.setChronometer(R.id.timer,SystemClock.elapsedRealtime()+rem,null,true);
  v.setChronometerCountDown(R.id.timer,true);v.setTextColor(R.id.timer,0xFF151515);
  int color=timerColor(rem);v.setInt(R.id.timer,"setBackgroundResource",color==0xFFFF4D58?R.drawable.pill_red:color==0xFFFFAD32?R.drawable.pill_amber:R.drawable.pill_green);
  int s=p.getInt("ds."+id,p.getInt("ds",new int[]{0,3,4}[profile]));
  String ds=s==0?t(l,16):s==1?t(l,17):s==3?"Team A · "+t(l,18)+" · 12:00":s==4?"Team B · "+t(l,19)+" · 21:00":"";
  v.setViewVisibility(R.id.dsBlock,ds.isEmpty()?View.GONE:View.VISIBLE);
  v.setViewVisibility(R.id.cta,s==0?View.VISIBLE:View.GONE);v.setViewVisibility(R.id.ds,s==0?View.GONE:View.VISIBLE);
  v.setTextViewText(R.id.ds,ds);v.setTextColor(R.id.ds,ink);v.setTextColor(R.id.dsTitle,muted);
  v.setTextViewText(R.id.cta,t(l,16));v.setTextColor(R.id.cta,0xFF181310);v.setInt(R.id.cta,"setBackgroundResource",PILLS[theme]);
  int agenda=p.getInt("agenda",0);
  boolean expanded=p.getBoolean("expanded."+id,false)&&agenda==0;
  v.setViewVisibility(R.id.calendarBlock,agenda==2?View.GONE:View.VISIBLE);
  // Demo entries belong only to the current local day; no future-day fallback.
  Date today=new Date();
  Calendar local=Calendar.getInstance();local.setTime(today);
  int minute=local.get(Calendar.HOUR_OF_DAY)*60+local.get(Calendar.MINUTE);
  int count=agenda==0?EVENT_MINUTES.length:1;
  int next=0;while(next<count&&EVENT_MINUTES[next]<minute)next++;
  int first=(expanded||next==count)?0:next;
  v.setTextViewText(R.id.calendar,expanded||next==count?t(l,9):t(l,8));v.setTextColor(R.id.calendar,muted);
  Locale language=Locale.forLanguageTag(p.getString("lang","it"));
  v.setTextViewText(R.id.eventDate,new SimpleDateFormat("EEE d MMM",language).format(today));v.setTextColor(R.id.eventDate,muted);
  v.setTextViewText(R.id.topEvent,t(l,12+first));v.setTextViewText(R.id.topTime,EVENT_TIMES[first]);
  v.setTextColor(R.id.topEvent,ink);v.setTextColor(R.id.topTime,ink);
  v.setViewVisibility(R.id.toggle,agenda==0?View.VISIBLE:View.GONE);
  v.setTextViewText(R.id.toggle,expanded?t(l,11):t(l,10)+" (4)");
  v.setTextColor(R.id.toggle,light?ink:accent);
  v.setViewVisibility(R.id.day,expanded?View.VISIBLE:View.GONE);
  v.setTextViewText(R.id.day,"14:00  ·  "+t(l,13)+"\n16:00  ·  "+t(l,14)+"\n18:30  ·  "+t(l,15));v.setTextColor(R.id.day,ink);
  v.setOnClickPendingIntent(R.id.toggle,broadcast(c,TOGGLE,id));
  Intent settings=new Intent(c,Setup.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,id);
  PendingIntent setup=PendingIntent.getActivity(c,id,settings,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
  v.setOnClickPendingIntent(R.id.identity,setup);
  v.setOnClickPendingIntent(R.id.ds,setup);v.setOnClickPendingIntent(R.id.cta,setup);
  m.updateAppWidget(id,v);
 }
 @Override public void onUpdate(Context c,AppWidgetManager m,int[] ids){all(c);}
 @Override public void onAppWidgetOptionsChanged(Context c,AppWidgetManager m,int id,Bundle options){draw(c,m,id);}
 @Override public void onDeleted(Context c,int[] ids){
  SharedPreferences.Editor e=prefs(c).edit();
  for(int id:ids)e.remove("expanded."+id).remove("profile."+id).remove("ds."+id);
  e.apply();super.onDeleted(c,ids);
 }
 @Override public void onDisabled(Context c){((AlarmManager)c.getSystemService(Context.ALARM_SERVICE)).cancel(broadcast(c,TICK,0));}
 @Override public void onReceive(Context c,Intent i){
  if(TICK.equals(i.getAction())){all(c);return;}
  if(TOGGLE.equals(i.getAction())){
   int id=i.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,AppWidgetManager.INVALID_APPWIDGET_ID);
   if(id==AppWidgetManager.INVALID_APPWIDGET_ID)return;
   SharedPreferences p=prefs(c);String k="expanded."+id;
   p.edit().putBoolean(k,!p.getBoolean(k,false)).apply();draw(c,AppWidgetManager.getInstance(c),id);return;
  }
  super.onReceive(c,i);
 }
}
