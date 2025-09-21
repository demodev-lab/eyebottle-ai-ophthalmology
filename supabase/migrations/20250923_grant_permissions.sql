-- 모든 테이블에 대한 권한 부여

-- comments 테이블 권한
GRANT ALL ON public.comments TO anon;
GRANT ALL ON public.comments TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE comments_id_seq TO anon;
GRANT USAGE, SELECT ON SEQUENCE comments_id_seq TO authenticated;

-- eye_cartoons 테이블 권한
GRANT ALL ON public.eye_cartoons TO anon;
GRANT ALL ON public.eye_cartoons TO authenticated;

-- chatbot_config 테이블 권한
GRANT ALL ON public.chatbot_config TO anon;
GRANT ALL ON public.chatbot_config TO authenticated;

-- user_chatbot_config 테이블 권한
GRANT ALL ON public.user_chatbot_config TO anon;
GRANT ALL ON public.user_chatbot_config TO authenticated;