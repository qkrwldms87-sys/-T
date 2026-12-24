/* 회화연습 앱 설정 — 학생 앱(speaking.html)과 선생님 화면(teacher.html)이 함께 써요.
   여기 있는 키는 공개돼도 괜찮은 키예요. (보안은 1_setup.sql의 규칙이 지켜 줘요)
   secret / service_role 키는 절대 여기에 넣지 마세요. */
window.APP_CONFIG = {
  SUPABASE_URL: "https://ttkdzyvgxsvtqogitjen.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_gZK1vqchZzRJhRnqs8t-Hw_C3_lcTOe",

  /* 학생 아이디 → 로그인용 이메일 규칙. 한번 정하면 바꾸지 마세요. */
  ID_EMAIL: "growspeaking+{id}@gmail.com"
};
