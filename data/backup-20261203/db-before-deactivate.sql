--
-- PostgreSQL database dump
--

\restrict kEf1cz66aRtdmnTSfLo7WnmQozyYvOMwSBMjtxm1XbelZ7tXvlnd9e7oKrzhqpA

-- Dumped from database version 18.4
-- Dumped by pg_dump version 18.4

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: drizzle; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA drizzle;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: __drizzle_migrations; Type: TABLE; Schema: drizzle; Owner: -
--

CREATE TABLE drizzle.__drizzle_migrations (
    id integer NOT NULL,
    hash text NOT NULL,
    created_at bigint
);


--
-- Name: __drizzle_migrations_id_seq; Type: SEQUENCE; Schema: drizzle; Owner: -
--

CREATE SEQUENCE drizzle.__drizzle_migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: __drizzle_migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: drizzle; Owner: -
--

ALTER SEQUENCE drizzle.__drizzle_migrations_id_seq OWNED BY drizzle.__drizzle_migrations.id;


--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.audit_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    actor_id uuid,
    action text NOT NULL,
    target_type text,
    target_id text,
    detail jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: daily_opens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.daily_opens (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    day text NOT NULL,
    gift_id uuid,
    snapshot jsonb NOT NULL,
    code_id uuid,
    code text,
    answer text,
    answered_at timestamp with time zone,
    answer_edited boolean DEFAULT false NOT NULL,
    opened_at timestamp with time zone DEFAULT now() NOT NULL,
    delivered_at timestamp with time zone,
    delivered_by uuid
);


--
-- Name: gift_codes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.gift_codes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    seq bigint NOT NULL,
    gift_id uuid NOT NULL,
    code text NOT NULL,
    assigned_to uuid,
    assigned_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: gift_codes_seq_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.gift_codes_seq_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: gift_codes_seq_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.gift_codes_seq_seq OWNED BY public.gift_codes.seq;


--
-- Name: gifts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.gifts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    type text NOT NULL,
    title text NOT NULL,
    content text DEFAULT ''::text NOT NULL,
    url text,
    image_path text,
    delivery text,
    quantity_limit integer,
    issued_count integer DEFAULT 0 NOT NULL,
    weight integer DEFAULT 1 NOT NULL,
    status text DEFAULT 'visible'::text NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    solution text
);


--
-- Name: sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sessions (
    id text NOT NULL,
    user_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    last_seen_at timestamp with time zone DEFAULT now() NOT NULL,
    user_agent text
);


--
-- Name: settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.settings (
    key text NOT NULL,
    value jsonb NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    username text NOT NULL,
    username_lower text NOT NULL,
    password_hash text NOT NULL,
    display_name text DEFAULT ''::text NOT NULL,
    avatar_path text,
    interest_tags text[] DEFAULT '{}'::text[] NOT NULL,
    interest_note text DEFAULT ''::text NOT NULL,
    role text DEFAULT 'participant'::text NOT NULL,
    notice_seen_version integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: __drizzle_migrations id; Type: DEFAULT; Schema: drizzle; Owner: -
--

ALTER TABLE ONLY drizzle.__drizzle_migrations ALTER COLUMN id SET DEFAULT nextval('drizzle.__drizzle_migrations_id_seq'::regclass);


--
-- Name: gift_codes seq; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gift_codes ALTER COLUMN seq SET DEFAULT nextval('public.gift_codes_seq_seq'::regclass);


--
-- Data for Name: __drizzle_migrations; Type: TABLE DATA; Schema: drizzle; Owner: -
--

COPY drizzle.__drizzle_migrations (id, hash, created_at) FROM stdin;
1	ab2c7d0dbf2c56e53e4b8546c53f4c15d8899c879c5bed98bb46d9215547c684	1796057624862
2	bca5f1c6cd29263f9c011099168b3a49ed648d54cb46390b9971fc71badb4681	1796115643473
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.audit_logs (id, actor_id, action, target_type, target_id, detail, created_at) FROM stdin;
bccbef2a-3685-4069-b60f-389552b2de35	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	settings.start_day	settings	calendar_start_day	{"to": 1, "from": null}	2026-12-01 13:06:55.896542+07
e001591f-dd0b-4fe5-a3d3-a0cfb792034c	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	638cf246-5b68-4540-9d35-cd58bb761a5b	{"type": "present", "codes": 0, "title": "Lót ly họa tiết cây thông Noel"}	2026-12-01 14:03:00.992672+07
712c46df-a086-4783-be99-81565b6feab0	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	945e08d7-3186-4ee6-97d4-d73fa4efa3f0	{"type": "present", "codes": 0, "title": "Lót ly họa tiết Snowman"}	2026-12-01 15:17:30.129442+07
7bf0b795-0527-45cf-8a93-85b3faa250f0	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	ddfc2831-3af8-455e-b35a-10638af14b0b	{"type": "present", "codes": 0, "title": "Lót ly họa tiết mũ Noel"}	2026-12-01 15:19:47.66778+07
84dc9e01-c2cb-4347-85a1-443766967121	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	0db38760-fbd0-4102-a19d-6c4c0c6cd533	{"type": "present", "codes": 0, "title": "Keyring Christmas Tree"}	2026-12-01 15:28:20.591294+07
f12d7924-3f31-4811-b6a5-d63bd0b40673	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	ddfc2831-3af8-455e-b35a-10638af14b0b	{"title": "Noel Hat Coaster", "addedCodes": 0}	2026-12-01 15:28:48.235116+07
2964d283-5b7a-4185-ac5f-ab1250b392e1	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	945e08d7-3186-4ee6-97d4-d73fa4efa3f0	{"title": "Snowman Coaster", "addedCodes": 0}	2026-12-01 15:28:59.338708+07
8c3a45e6-a828-43d9-a119-d9cd1b9f42c3	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	638cf246-5b68-4540-9d35-cd58bb761a5b	{"title": "Christmas Tree Coaster", "addedCodes": 0}	2026-12-01 15:29:21.682829+07
2ed33a76-6f0a-4abb-802d-251df1539692	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	51771b8c-6efb-430e-a264-15c96d9ef839	{"type": "riddle", "codes": 0, "title": "Joke of the day"}	2026-12-01 15:51:23.489219+07
e9efee24-b223-4da8-ae3a-26f2a7331d21	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	e5254508-1226-471b-bd59-d70341236e4c	{"type": "riddle", "codes": 0, "title": "Joke of the day"}	2026-12-01 15:54:38.888046+07
4bfcaaa1-0c3c-403e-b1a9-8f7678349bfb	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	5dd8f28d-f5e0-433b-a0dd-b8d44fd94f1d	{"type": "joke", "codes": 0, "title": "Quote of the day"}	2026-12-01 15:55:35.809437+07
b61e0daa-0be3-4ccd-97b2-d062315ce26e	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	51771b8c-6efb-430e-a264-15c96d9ef839	{"title": "Joke of the day", "addedCodes": 0}	2026-12-01 16:03:47.058886+07
c86127da-ca7a-475e-b02e-c9acc28c1b89	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	e5254508-1226-471b-bd59-d70341236e4c	{"title": "Joke of the day", "addedCodes": 0}	2026-12-01 16:03:52.207702+07
c66b2457-43a9-40a4-926b-78840e6da075	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	5dd8f28d-f5e0-433b-a0dd-b8d44fd94f1d	{"title": "Quote of the day", "addedCodes": 0}	2026-12-01 16:04:04.540898+07
905fd7f4-7565-4ea4-9679-966538dc3838	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	e5254508-1226-471b-bd59-d70341236e4c	{"title": "Joke of the day", "addedCodes": 0}	2026-12-01 16:04:08.552727+07
75dc521b-1445-4959-8155-8ae587f1a529	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	e5254508-1226-471b-bd59-d70341236e4c	{"title": "Joke of the day", "addedCodes": 0}	2026-12-01 16:04:09.40439+07
3ddf3241-919c-4f06-928e-8a42ca891a16	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	e5254508-1226-471b-bd59-d70341236e4c	{"title": "Joke of the day", "addedCodes": 0}	2026-12-01 16:04:42.01653+07
cd67f537-9dc4-4a88-b5b2-afc61919c201	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	366fcd52-d294-4e61-8eb9-67647900001d	{"type": "joke", "codes": 0, "title": "Quote of the day"}	2026-12-01 16:07:21.284916+07
1ea746d6-3c1d-4fbc-805b-84eec478e831	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	55bce921-35ce-4960-b6bb-da3659abdae8	{"type": "joke", "codes": 0, "title": "Quote of the day"}	2026-12-01 16:08:50.648091+07
69809875-6462-44e5-850e-b42376a23cff	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	5dd8f28d-f5e0-433b-a0dd-b8d44fd94f1d	{"title": "Quote of the day", "addedCodes": 0}	2026-12-01 16:09:23.942698+07
2dbc12f8-6b7f-4329-990a-e065d793ddc1	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	467c5451-adcb-4a81-90df-ccfdd981a3c5	{"type": "joke", "codes": 0, "title": "Quote of the day"}	2026-12-01 16:10:52.618769+07
dae18b40-76e5-4688-a71d-003bad7b285f	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	b5e678d7-043b-4916-9ad9-6cb90f98bf82	{"type": "song", "codes": 0, "title": "Bài hát tặng bạn"}	2026-12-01 16:10:54.583953+07
756d47cf-a59c-46db-a5fd-b4359b0b7858	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	b25fab97-7448-45d6-97ce-0f9116d685b5	{"type": "joke", "codes": 0, "title": "Quote of the day"}	2026-12-01 16:12:44.854996+07
44c92d9f-23c5-4aed-be15-3043b0a17f2e	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	4b10892e-4ec1-41fc-a0b3-b88e416fa886	{"type": "voucher", "codes": 0, "title": "Voucher"}	2026-12-01 16:13:25.572905+07
69cb01c0-14bc-4224-82f3-7064ec473d32	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	7261a3a7-93fa-4e65-83ee-ef203d78ad17	{"type": "joke", "codes": 0, "title": "Quote of the day"}	2026-12-01 16:16:55.665075+07
659922f9-7b24-42e8-816f-f785fa0c5961	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	37c86ac5-13fa-46a4-97d4-5fd5df27ef19	{"type": "phone_card", "codes": 0, "title": "Thẻ điện thoại Viettel"}	2026-12-01 16:19:07.797357+07
a85bc168-45f1-4f97-a7d0-47448975fd4f	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	37c86ac5-13fa-46a4-97d4-5fd5df27ef19	{"title": "Thẻ điện thoại", "addedCodes": 0}	2026-12-01 16:20:07.415424+07
0b2cf398-30f4-46ce-b603-55d20bfad80b	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	37c86ac5-13fa-46a4-97d4-5fd5df27ef19	{"title": "Thẻ điện thoại", "addedCodes": 0}	2026-12-01 16:24:49.423394+07
4f2681d0-03fd-419e-b76d-8a98a5a32a61	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	7261a3a7-93fa-4e65-83ee-ef203d78ad17	{"title": "Quote of the day", "addedCodes": 0}	2026-12-01 16:24:55.502793+07
c664e77d-46d7-4627-a7b6-557a0415ad2f	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	4b10892e-4ec1-41fc-a0b3-b88e416fa886	{"title": "Voucher", "addedCodes": 0}	2026-12-01 16:25:01.417879+07
b4e638bc-fea3-4180-a208-2654950408a6	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	b25fab97-7448-45d6-97ce-0f9116d685b5	{"title": "Quote of the day", "addedCodes": 0}	2026-12-01 16:25:23.301963+07
c9320b69-6c66-487f-bc18-6e1b710da54e	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	b5e678d7-043b-4916-9ad9-6cb90f98bf82	{"title": "Bài hát tặng bạn", "addedCodes": 0}	2026-12-01 16:25:30.055318+07
941b01cd-abbb-4ac7-b24b-de91375a8387	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	467c5451-adcb-4a81-90df-ccfdd981a3c5	{"title": "Quote of the day", "addedCodes": 0}	2026-12-01 16:25:35.198956+07
02918872-21e3-4ad1-a1af-a9de644034b2	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	55bce921-35ce-4960-b6bb-da3659abdae8	{"title": "Quote of the day", "addedCodes": 0}	2026-12-01 16:25:40.039621+07
392b0c32-3484-4f3c-838a-ab8f9a802ef4	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	366fcd52-d294-4e61-8eb9-67647900001d	{"title": "Quote of the day", "addedCodes": 0}	2026-12-01 16:26:08.960895+07
28c302de-285a-4917-9584-9789154dff07	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	5dd8f28d-f5e0-433b-a0dd-b8d44fd94f1d	{"title": "Quote of the day", "addedCodes": 0}	2026-12-01 16:26:13.841508+07
484b86ab-7730-4d75-88aa-d858d62d6fb8	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	e5254508-1226-471b-bd59-d70341236e4c	{"title": "Joke of the day", "addedCodes": 0}	2026-12-01 16:26:51.068073+07
65232ad2-319c-48b1-b7c3-b38930f11f6d	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	51771b8c-6efb-430e-a264-15c96d9ef839	{"title": "Joke of the day", "addedCodes": 0}	2026-12-01 16:26:58.471277+07
491e3416-dc4d-4739-a67c-11a588d2a864	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	0db38760-fbd0-4102-a19d-6c4c0c6cd533	{"title": "Keyring Christmas Tree", "addedCodes": 0}	2026-12-01 16:27:16.578747+07
76db3cbf-086e-4d1b-953c-cb968956d4a6	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	ddfc2831-3af8-455e-b35a-10638af14b0b	{"title": "Noel Hat Coaster", "addedCodes": 0}	2026-12-01 16:28:18.654381+07
db9e7c7b-ce16-464b-ab30-9e28608e7365	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	945e08d7-3186-4ee6-97d4-d73fa4efa3f0	{"title": "Snowman Coaster", "addedCodes": 0}	2026-12-01 16:28:34.176159+07
2a0ca881-40dc-49c1-8740-3b634120da6e	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	638cf246-5b68-4540-9d35-cd58bb761a5b	{"title": "Christmas Tree Coaster", "addedCodes": 0}	2026-12-01 16:28:49.160508+07
e78786a9-e597-4733-9be8-8bc34d2aa825	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	37c86ac5-13fa-46a4-97d4-5fd5df27ef19	{"title": "Thẻ điện thoại", "addedCodes": 0}	2026-12-01 16:31:35.79166+07
f7fe7727-e850-437f-b868-90b0876152f2	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	37c86ac5-13fa-46a4-97d4-5fd5df27ef19	{"title": "Thẻ điện thoại", "addedCodes": 0}	2026-12-01 16:46:22.43239+07
5ff6206f-79b4-4610-a314-4a3484ca9744	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	37c86ac5-13fa-46a4-97d4-5fd5df27ef19	{"title": "Thẻ điện thoại", "addedCodes": 0}	2026-12-01 16:46:33.28014+07
ea5c4ce4-6487-456b-8ac6-afa19c398397	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	7261a3a7-93fa-4e65-83ee-ef203d78ad17	{"title": "Quote of the day", "addedCodes": 0}	2026-12-01 16:46:56.18342+07
37d3e596-bb3b-4577-b63e-be68b7a976a7	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	0db38760-fbd0-4102-a19d-6c4c0c6cd533	{"title": "Keyring Christmas Tree", "addedCodes": 0}	2026-12-01 16:47:16.576193+07
a67e087b-ed49-4f22-b9ab-9aefa1d82912	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	64cb3b3b-fedf-4d4e-90e4-3ec02a666bf7	{"type": "voucher", "codes": 0, "title": "Voucher"}	2026-12-01 17:18:11.147055+07
b0759e8c-5162-43e6-aa4d-ce2a548afbf0	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	64cb3b3b-fedf-4d4e-90e4-3ec02a666bf7	{"title": "Voucher Haidilao", "addedCodes": 0}	2026-12-01 17:19:08.248222+07
e794ecf6-9874-4a5c-8a7d-b3f146f66df2	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	3793ee10-702c-49a1-9de3-6a59b6049adf	{"type": "voucher", "codes": 2, "title": "Voucher Poker"}	2026-12-02 12:52:54.930352+07
582e4753-e067-436f-86d5-f8a6991c397b	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	09619da9-a176-4782-ae2c-c887f71d4aff	{"type": "present", "codes": 0, "title": "Vòng tay Custom"}	2026-12-02 12:57:14.639825+07
23b8442a-ec86-4eff-bed3-0f0b8bf1a7db	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	fbd80644-5481-44dd-bfd9-dc6c19404628	{"type": "present", "codes": 0, "title": "Bờm Tuần lộc"}	2026-12-02 13:01:07.275461+07
3e593632-190c-4861-b540-421b7a16f753	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	f92e2acc-5938-40a8-981d-b6efb612df14	{"type": "present", "codes": 0, "title": "Số Xé"}	2026-12-02 13:14:28.077066+07
c48a0a30-eade-4fee-a0e1-06f6798d462d	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	9bf275b0-b5a6-49c3-8b4d-70fd8220c94d	{"type": "present", "codes": 0, "title": "Kẹp sách"}	2026-12-02 13:15:32.606318+07
e12ca511-f118-4da7-a63f-253a96263900	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	62100cc8-2827-4f26-b7bf-8c5a0ee264ca	{"type": "present", "codes": 0, "title": "Khăn giấy"}	2026-12-02 13:18:04.513636+07
0ee03992-f683-471f-9f7d-7f1e00172b95	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	62100cc8-2827-4f26-b7bf-8c5a0ee264ca	{"title": "Khăn giấy", "addedCodes": 0}	2026-12-02 13:18:35.954594+07
e9c44eba-4d39-4ba4-a750-c481a3cd99aa	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	62100cc8-2827-4f26-b7bf-8c5a0ee264ca	{"title": "Khăn giấy", "addedCodes": 0}	2026-12-02 16:20:46.342734+07
a12471a0-f31e-48f7-974b-ce91dfbe9048	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	945e08d7-3186-4ee6-97d4-d73fa4efa3f0	{"title": "Snowman Coaster", "addedCodes": 0}	2026-12-02 18:14:11.746537+07
0b996b9c-b10b-47d2-8068-b1fe94c3f06a	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	638cf246-5b68-4540-9d35-cd58bb761a5b	{"title": "Christmas Tree Coaster", "addedCodes": 0}	2026-12-02 18:14:32.507186+07
964d09ff-aeec-493c-94d0-e4dfd5127d09	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	b6ec398b-c116-44cb-8ecb-8b8a5fc01854	{"type": "present", "codes": 0, "title": "Bim bim tuổi thơ"}	2026-12-02 21:19:23.669618+07
a60bc135-8c59-4961-8416-5ecd69190c64	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	62100cc8-2827-4f26-b7bf-8c5a0ee264ca	{"title": "Khăn giấy", "addedCodes": 0}	2026-12-02 21:21:29.73034+07
c0c815f5-aab5-49b0-b6f5-5856abcb6633	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	91b7341d-2d23-4a85-b801-e488f84dcfc3	{"type": "present", "codes": 0, "title": "Kẹo dẻo chưa đến 1m"}	2026-12-02 21:26:02.472792+07
d61a7e57-8574-4916-b6be-c1784dff1c1e	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	91b7341d-2d23-4a85-b801-e488f84dcfc3	{"title": "Kẹo dẻo chưa đến 1m", "addedCodes": 0}	2026-12-02 21:26:10.300767+07
f9a60962-dd71-4403-a2ff-d091facc4e0b	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	6f6e8c2f-32af-4174-aa5e-51153790ee08	{"type": "present", "codes": 0, "title": "Singum Doublemint"}	2026-12-02 21:31:02.415625+07
eb2c00be-7a8e-4148-8b2c-d1198dd1c2c5	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	d8e1f707-8601-4828-95ef-89d2ec409a89	{"type": "present", "codes": 0, "title": "Cánh gà chiên giòn"}	2026-12-02 21:32:36.692861+07
7575b1fd-78be-4324-9260-ff8433874eef	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	c5dd2859-99df-40ac-8181-00fea509d81e	{"type": "present", "codes": 0, "title": "Fruit Roll"}	2026-12-02 21:36:06.278795+07
4a61eb4a-ae83-4372-9b4f-c5e275a82e61	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	c5dd2859-99df-40ac-8181-00fea509d81e	{"title": "Fruit Roll Chanh Táo", "addedCodes": 0}	2026-12-02 21:36:17.592694+07
c6a4d2ff-f75f-4bf1-bf98-e87fd18e3b72	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	e4c5ccf4-f82b-4da2-a72d-9f08039ff51d	{"type": "present", "codes": 0, "title": "Fruit Roll Chanh Dâu"}	2026-12-02 21:37:45.710665+07
2cd91597-df80-420f-8bf3-3d2a38a686d7	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	e4c5ccf4-f82b-4da2-a72d-9f08039ff51d	{"title": "Fruit Roll Chanh Dâu", "addedCodes": 0}	2026-12-02 21:38:01.831944+07
bc36fe2e-ac10-44ff-8f1f-77ded3f08b2e	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	9a360465-1c77-4db0-9a79-af6d5436a2a2	{"type": "present", "codes": 0, "title": "Cube Milo siêu to khổng lồ"}	2026-12-02 21:43:50.616045+07
30979aac-5919-4ae8-802f-e15926e1943b	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.create	gift	3330055f-091e-4171-a04c-d1e23e216c04	{"type": "present", "codes": 0, "title": "Zai Zai vị Xoài"}	2026-12-02 21:48:43.709429+07
498f0987-d4b7-4399-b465-491f0886e1a9	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	09619da9-a176-4782-ae2c-c887f71d4aff	{"title": "Vòng tay Custom", "addedCodes": 0}	2026-12-03 00:33:21.113344+07
00e7fe1a-c5dd-4b16-a733-40d46cf0d224	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	gift.update	gift	09619da9-a176-4782-ae2c-c887f71d4aff	{"title": "Vòng tay Custom", "addedCodes": 0}	2026-12-03 00:33:21.167804+07
\.


--
-- Data for Name: daily_opens; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.daily_opens (id, user_id, day, gift_id, snapshot, code_id, code, answer, answered_at, answer_edited, opened_at, delivered_at, delivered_by) FROM stdin;
2ee5185e-f3bd-48b6-a0b8-1a7f570da9e0	c64fb878-7358-4cf1-bf33-76dd19201d6f	2026-12-01	d3f97aca-3532-4720-bd93-de6182db0996	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "🎮 Đã tiêu hao toàn bộ mana nhưng vẫn không triệu hồi được phần thưởng!", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-01 16:43:09.179+07	\N	\N
4abdc537-4053-41af-b095-16b2f61d9110	3ec03ab2-75cd-4d4a-89e8-3ebfa60c3cf7	2026-12-01	37c86ac5-13fa-46a4-97d4-5fd5df27ef19	{"url": null, "type": "phone_card", "title": "Thẻ điện thoại", "content": "Viettel", "delivery": "hand", "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-01 17:05:09.521+07	\N	\N
f115f1f1-86a8-44ad-bc34-f87d1b5acad3	a87ba187-5a1d-424c-b8f9-5905f9f307a3	2026-12-01	4b10892e-4ec1-41fc-a0b3-b88e416fa886	{"url": null, "type": "voucher", "title": "Voucher", "content": "Mã giảm giá 50% shopee express (lấy được ở fanmeeting)", "delivery": "hand", "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-01 17:05:55.033+07	\N	\N
6108abfe-f736-42ba-a1cb-bde2dd2a6a1d	6be890d9-4551-42c7-8037-8578a01b2fc6	2026-12-01	aa4b5b20-46a8-48af-bcda-83e2c420f70a	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "🎵 Đã từng hy vọng thật nhiều, để rồi phải học cách chấp nhận.", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-01 17:05:55.129+07	\N	\N
29d287ec-7b59-4226-80dd-e8758e47b1df	6a32266d-7329-435f-b065-e99b5ae1f34e	2026-12-01	0db38760-fbd0-4102-a19d-6c4c0c6cd533	{"url": null, "type": "present", "title": "Keyring Christmas Tree", "content": "", "delivery": null, "imageUrl": "/uploads/gifts/56f74b23-4ed2-4f61-8031-0f70533c99a6.webp", "solution": null}	\N	\N	\N	\N	f	2026-12-01 17:06:01.933+07	\N	\N
2211234a-043f-4f0c-9b39-3456c309129a	1e17367e-7937-4d56-9313-0068ea12b732	2026-12-01	b25fab97-7448-45d6-97ce-0f9116d685b5	{"url": null, "type": "joke", "title": "Quote of the day", "content": "Bạn làm được tôi mừng cho bạn\\nBạn làm tất cả tôi mừng cho tôi ", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-01 17:07:26.578+07	\N	\N
8be4b686-6051-4144-890e-e93890c627c1	5856b280-babf-4df3-a8cb-a3d846c96744	2026-12-01	2aad5343-1fe6-4582-be99-7809e0da314f	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "🧎 Xin cúi đầu trước độ đen của ngày hôm nay.", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-01 17:07:36.949+07	\N	\N
3c71767f-0de0-4047-b7c7-fef37bacecea	97a93384-0c68-44d6-ad20-b81237cd5dc4	2026-12-01	59481584-3f34-48e9-a14c-7a17de0abf76	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "🧘 Đời là bể khổ, qua được bể khổ thì... đến lượt bể tiếp theo.", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-01 17:16:06.81+07	\N	\N
57b3321e-7d6b-4959-8520-d4ed3ed394d0	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01	467c5451-adcb-4a81-90df-ccfdd981a3c5	{"url": null, "type": "joke", "title": "Quote of the day", "content": "Có nhiều việc cứ nghĩ là khó\\nNhưng đến lúc bắt tay vào làm mới thấy là ko làm đc \\n-Đức Nhân Tâm-", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-01 17:16:28.098+07	\N	\N
d11c5a9f-9535-49b7-b367-f373240eabf4	c5252437-1a7d-4412-9701-8995695e5eb1	2026-12-01	b25fab97-7448-45d6-97ce-0f9116d685b5	{"url": null, "type": "joke", "title": "Quote of the day", "content": "Bạn làm được tôi mừng cho bạn\\nBạn làm tất cả tôi mừng cho tôi ", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-01 17:45:04.849+07	\N	\N
38b3b9dd-1ce7-4bde-9a54-12b9df4509a8	111d5658-27c1-41d6-a615-dec261fafb88	2026-12-01	b25fab97-7448-45d6-97ce-0f9116d685b5	{"url": null, "type": "joke", "title": "Quote of the day", "content": "Bạn làm được tôi mừng cho bạn\\nBạn làm tất cả tôi mừng cho tôi ", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-01 18:33:14.226+07	\N	\N
b0339be7-ba51-4608-ad7e-224cb6f980fd	1e17367e-7937-4d56-9313-0068ea12b732	2026-12-02	fb049aef-6299-469d-9220-a0fd2673bf0c	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "💀 Vũ trụ bảo: \\"Không phải hôm nay!\\" Và cũng chưa chắc là ngày mai!", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-02 09:09:18.775+07	\N	\N
ba0b2068-61fd-4b0f-8b48-151f34ae9795	6be890d9-4551-42c7-8037-8578a01b2fc6	2026-12-02	ddfc2831-3af8-455e-b35a-10638af14b0b	{"url": null, "type": "present", "title": "Noel Hat Coaster", "content": "", "delivery": null, "imageUrl": "/uploads/gifts/49239f14-74b7-400d-812e-2035b519232c.webp", "solution": null}	\N	\N	\N	\N	f	2026-12-02 09:40:46.054+07	\N	\N
269a4900-3e58-4e67-9e76-ccb0054c79fa	97a93384-0c68-44d6-ad20-b81237cd5dc4	2026-12-02	cbe6ca75-1940-43fe-82d6-459864100d53	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "🫡 Permission denied: Vui lòng liên hệ admin để được cấp quyền may mắn!", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-02 09:41:47.756+07	\N	\N
a598a6a4-4a75-4f40-9b67-e9ffb6028585	5856b280-babf-4df3-a8cb-a3d846c96744	2026-12-02	ca5a3983-7df4-4d0b-8061-4139eb17a1d3	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "🎅 Ông già Noel vừa kiểm tra danh sách và quyết định... để lần sau nhé!", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-02 09:42:00.579+07	\N	\N
177f9b22-8650-433c-8ecc-1bed44a56c84	6a32266d-7329-435f-b065-e99b5ae1f34e	2026-12-02	e0b36845-d0ae-4c45-8c7b-9751abc16c1b	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "🎁 Cuộc sống là những sự lựa chọn, nhưng đôi khi lựa chọn lại không chọn mình.", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-02 10:12:32.908+07	\N	\N
3609daca-82e0-47f1-9498-d75058af0a6a	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02	c185c6d9-9f73-40c0-9c89-c1f46d9386c7	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "🤡 Đi làm vì đam mê, trượt quà vì nhân phẩm!", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-02 11:33:33.05+07	\N	\N
fc0043cd-1c83-448f-9f42-188f684216d0	c64fb878-7358-4cf1-bf33-76dd19201d6f	2026-12-02	3047f74e-011c-4d0f-bae0-dad132268ed0	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "💀 Đã cố gắng hết sức nhưng sếp may mắn không duyệt!", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-02 11:34:15.539+07	\N	\N
02b31aa1-573a-44a6-b884-c4c53ee133f3	3ec03ab2-75cd-4d4a-89e8-3ebfa60c3cf7	2026-12-02	673873c9-b330-4f25-b1f5-99345acc5a38	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "🥲 Nhân phẩm âm điểm, thử lại kèo sau nha!", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-02 12:34:43.368+07	\N	\N
891fa7a6-8b2e-40ac-95f2-958f5bf901af	111d5658-27c1-41d6-a615-dec261fafb88	2026-12-02	40716747-6e84-43ab-9bfb-a64fb7ebc677	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "🎁 Cuộc đời công bằng lắm, ai cũng có cơ hội... chỉ là không phải cơ hội trúng quà.", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-02 12:58:09.568+07	\N	\N
a75f38bb-4a7e-48fe-a63d-8e5250f451b2	a87ba187-5a1d-424c-b8f9-5905f9f307a3	2026-12-02	09619da9-a176-4782-ae2c-c887f71d4aff	{"url": null, "type": "present", "title": "Vòng tay Custom", "content": "Design tùy duyên.\\nTên ai tùy ý bạn.", "delivery": null, "imageUrl": "/uploads/gifts/40b63f30-7ebd-4ff0-8c24-df9606abec9e.webp", "solution": null}	\N	\N	\N	\N	f	2026-12-02 16:30:50.477+07	\N	\N
b541dae6-8cf0-468c-a9d0-30995ae1ec8b	736c0cb2-373b-4444-8c97-1c48424549a6	2026-12-02	7261a3a7-93fa-4e65-83ee-ef203d78ad17	{"url": null, "type": "joke", "title": "Quote of the day", "content": "Thất bại lần này sẽ là động lực giúp chúng ta quen dần với những thất bại sau.\\n-Đức Nhân Tâm-", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-02 16:32:03.24+07	\N	\N
bcf64361-21d5-4c04-b111-8533c9863a92	c64fb878-7358-4cf1-bf33-76dd19201d6f	2026-12-03	3330055f-091e-4171-a04c-d1e23e216c04	{"url": null, "type": "present", "title": "Zai Zai vị Xoài", "content": "", "delivery": null, "imageUrl": "/uploads/gifts/5fae5101-dbd9-4813-9832-46b658186e49.webp", "solution": null}	\N	\N	\N	\N	f	2026-12-03 09:29:16.094+07	\N	\N
7027d914-f3c7-41d3-94b3-174f81b12928	6a32266d-7329-435f-b065-e99b5ae1f34e	2026-12-03	b6ec398b-c116-44cb-8ecb-8b8a5fc01854	{"url": null, "type": "present", "title": "Bim bim tuổi thơ", "content": "", "delivery": null, "imageUrl": "/uploads/gifts/7166856b-f840-4bbd-98e6-526747bd42c4.webp", "solution": null}	\N	\N	\N	\N	f	2026-12-03 09:30:31.68+07	\N	\N
968aa4c6-7b91-4a01-adfc-1546ee436b8a	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-03	e4c5ccf4-f82b-4da2-a72d-9f08039ff51d	{"url": null, "type": "present", "title": "Fruit Roll Chanh Dâu", "content": "Hương vị bí ẩn!\\nBiến mất khỏi mọi gian hàng!\\nNếu trúng vui lòng gọi hội Admin chúng tôi ra thưởng thức cùng nhé 🤤", "delivery": null, "imageUrl": "/uploads/gifts/660de376-6827-4725-9c05-7e98d14d0c01.webp", "solution": null}	\N	\N	\N	\N	f	2026-12-03 09:30:33.68+07	\N	\N
9db32a67-8578-47d6-9b46-36d1965cb8d4	97a93384-0c68-44d6-ad20-b81237cd5dc4	2026-12-03	fce1f573-c484-46b0-9b27-90cc55f3a1f0	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "🐛 It's not a bug, it's a feature: Không trúng quà là tính năng, không phải lỗi!", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-03 09:34:06.731+07	\N	\N
3227b02f-498d-4dc5-b2a1-2d59d4ecaf9d	736c0cb2-373b-4444-8c97-1c48424549a6	2026-12-03	7d77cb19-5a8e-453d-9348-cc0d1ed5eb9b	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "🤡 Người ăn không hết, kẻ lần chẳng ra. Đời nó thế!", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-03 09:34:39.897+07	\N	\N
e99d45d1-5585-4d8e-8833-74a398ded449	1e17367e-7937-4d56-9313-0068ea12b732	2026-12-03	4c92e930-0ce7-4586-baaf-9ce18e101a4f	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "🥲 Đã manifest rất nhiều nhưng vũ trụ vẫn chưa phản hồi.", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-03 09:35:45.865+07	\N	\N
821ce49a-ea0e-419e-a3ed-8f2329044e1d	a87ba187-5a1d-424c-b8f9-5905f9f307a3	2026-12-03	f98d1df5-5315-4143-ba34-38fb19378a28	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "🥲 Đề nghị làm đơn xin nghỉ phép để đi tìm vận may!", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-03 09:59:42.312+07	\N	\N
5528f167-f97b-4884-b17c-f8162a557f41	6be890d9-4551-42c7-8037-8578a01b2fc6	2026-12-03	02c809e6-8343-4603-92d9-560ee6367ad4	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "🎵 Đôi khi điều đau lòng nhất là nhìn thấy người khác có được thứ mình mong muốn.", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-03 10:10:21.614+07	\N	\N
2fcb9c8c-f33d-4a0c-8afe-b9282646eba4	3ec03ab2-75cd-4d4a-89e8-3ebfa60c3cf7	2026-12-03	cbc07c6f-209e-4b56-ab70-ce85be81a0df	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "🤣 SELECT * FROM luck: Query thành công, trả về 0 records!", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-03 10:15:03.947+07	\N	\N
d9f5eeb0-c974-44bb-aeba-8abffb8f21b8	e647e6e5-3c83-4f98-8916-6ec99fc6647f	2026-12-03	66e46820-aef5-469d-b2b6-c043d8af8dad	{"url": null, "type": "luck", "title": "Chúc may mắn lần sau!", "content": "🫡 Xin chúc mừng! Đã mở khóa thành tựu: Người chơi hệ kiên nhẫn!", "delivery": null, "imageUrl": null, "solution": null}	\N	\N	\N	\N	f	2026-12-03 10:22:45.75+07	\N	\N
\.


--
-- Data for Name: gift_codes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.gift_codes (id, seq, gift_id, code, assigned_to, assigned_at, created_at) FROM stdin;
3590e30e-2e59-47f6-b474-2d4f46be3fcc	1	3793ee10-702c-49a1-9de3-6a59b6049adf	Poker-Goat	\N	\N	2026-12-02 12:52:54.930352+07
1f8961d5-811b-41b3-9b2a-3a4d0dba394c	2	3793ee10-702c-49a1-9de3-6a59b6049adf	Poker-2027	\N	\N	2026-12-02 12:52:54.930352+07
\.


--
-- Data for Name: gifts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.gifts (id, type, title, content, url, image_path, delivery, quantity_limit, issued_count, weight, status, created_by, created_at, updated_at, solution) FROM stdin;
aa4b5b20-46a8-48af-bcda-83e2c420f70a	luck	Chúc may mắn lần sau!	🎵 Đã từng hy vọng thật nhiều, để rồi phải học cách chấp nhận.	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
fb049aef-6299-469d-9220-a0fd2673bf0c	luck	Chúc may mắn lần sau!	💀 Vũ trụ bảo: "Không phải hôm nay!" Và cũng chưa chắc là ngày mai!	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
ca5a3983-7df4-4d0b-8061-4139eb17a1d3	luck	Chúc may mắn lần sau!	🎅 Ông già Noel vừa kiểm tra danh sách và quyết định... để lần sau nhé!	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
91b7341d-2d23-4a85-b801-e488f84dcfc3	present	Kẹo dẻo chưa đến 1m	Vẫn còn dài hơn vận may của bạn	\N	gifts/45e97590-a3b9-4709-be29-30248bc60e2e.webp	\N	6	0	6	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 21:26:02.472792+07	2026-12-02 21:26:10.301+07	\N
c698bd4c-bd76-4925-b166-f629aee42b72	luck	Chúc may mắn lần sau!	🎁 Quà không chọn bạn, nhưng chúng ta vẫn có thể chọn niềm tin. Chúc may mắn lần sau!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
0c28fa12-8273-4f14-8144-c333388b315d	luck	Chúc may mắn lần sau!	🤣 Vũ trụ vừa gửi tín hiệu: Hôm nay bạn nên tích đức, ngày mai tính tiếp!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
4d612508-b12f-42f7-885d-bc0bfe565534	luck	Chúc may mắn lần sau!	Không phải bạn không may, chỉ là hôm nay may mắn đang bận ưu tiên người khác!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
2621b9cd-d238-40aa-8c8d-b2dee50bb7a4	luck	Chúc may mắn lần sau!	🥹 Hệ thống đã cố gắng tìm quà cho bạn, nhưng tin tặc đã đánh cắp kho quà!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
d4596ccd-1976-467d-8b1c-c0be529c0625	luck	Chúc may mắn lần sau!	🦌 Tuần lộc đã giao quà, nhưng không phải địa chỉ này!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
75bb633e-71a1-4703-91af-90793f29f2fd	luck	Chúc may mắn lần sau!	🎄 Cơ hội trúng quà vừa lướt qua nhanh hơn deadline cuối tháng!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
5538baee-27bd-4931-a652-ea2df1bdea69	luck	Chúc may mắn lần sau!	💀 Quà thì có hạn, còn xui thì vô hạn!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
feb65d68-c89b-4ca0-bda6-162001f951f4	luck	Chúc may mắn lần sau!	🍀 Vía trúng quà đang loading... vui lòng chờ đến kiếp sau!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
f9c1980b-6025-4bc1-a69f-77cfed74cc8e	luck	Chúc may mắn lần sau!	🫠 Cái gì cũng có thể xảy ra, trừ việc trúng quà lúc này!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
7114d2a3-c3be-44c8-a3cc-d64d0950ad41	luck	Chúc may mắn lần sau!	😭 Alo thần may mắn, sao seen mà không rep?	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
c9398517-30f6-46bf-8987-dabf707cbf9e	luck	Chúc may mắn lần sau!	💅 Không trúng quà nhưng vẫn phải giữ thần thái!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
d6a26c68-e4f1-4b93-bd21-336c347b0493	luck	Chúc may mắn lần sau!	🎅 Noel này hơi lạnh, chắc tại thiếu quà để sưởi ấm!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
d4f2fdec-23db-413b-86e9-1d622303c09e	luck	Chúc may mắn lần sau!	🥹 Số hưởng thì chưa thấy, chỉ thấy số nhọ!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
fa29b13e-f0b5-4689-bce9-d8998fcdad92	luck	Chúc may mắn lần sau!	😭 Người ta có quà, mình có trải nghiệm. Cũng là một dạng tài sản!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
1d053757-892d-4fbf-b78f-cd32f718477f	luck	Chúc may mắn lần sau!	🐧 Trượt giải không đáng sợ, đáng sợ là trượt liên tiếp!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
e69e08e2-b669-4327-bd91-a3fb18cccd9a	luck	Chúc may mắn lần sau!	🤡 Nhân phẩm thế này thì ông già Noel cũng xin phép bó tay!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
d4869e42-2f7c-48ff-9cc7-94dc95b88602	luck	Chúc may mắn lần sau!	💀 Quay số bằng niềm tin hay gì mà chưa thấy quà?	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
e2f44303-96d0-41e9-ab21-13712bdc81f3	luck	Chúc may mắn lần sau!	🥲 Người có số hưởng thì trúng quà, người có số nhọ thì trúng... lượt tiếp theo!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
981d7338-4342-4917-895a-7da852ece645	luck	Chúc may mắn lần sau!	🫠 May mắn không mỉm cười, chắc đang bận cười người khác!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
4123f675-18f0-4971-9a53-042c4fc54ff7	luck	Chúc may mắn lần sau!	🤣 Tích cực lên! Ít nhất hôm nay vẫn chưa mất gì ngoài hy vọng!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
449c10d5-17d7-4ac8-807b-e247a3b47ee9	luck	Chúc may mắn lần sau!	🐧 Quà không thiếu, chỉ thiếu mỗi cái vía trúng!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
135640ac-9899-4b45-8567-38d1cbc17e5b	luck	Chúc may mắn lần sau!	💅 Không phải không có thực lực, chỉ là nhân phẩm chưa được cấp phép!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
5e06c8b1-e053-4452-9b1a-ad19d2b42b8d	luck	Chúc may mắn lần sau!	😭 Đã đến lúc nghiêm túc xem lại phong thủy chỗ ngồi!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
5edcaf50-7057-4431-95d3-3236604004cb	luck	Chúc may mắn lần sau!	🎁 Quà đã né rất khéo, đúng là có duyên không có phận!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
c382d2e4-0779-4389-84ae-9b59f50bdfba	luck	Chúc may mắn lần sau!	🫡 Xin chúc mừng! Danh hiệu "Người chơi kiên trì nhất hệ mặt trời" đã thuộc về bạn!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
799bff5f-d369-48ca-ae0d-526936739f12	luck	Chúc may mắn lần sau!	💀 404 Not Found: Không tìm thấy quà trong nhân phẩm!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
4125160b-fe1d-438d-8d6a-a360101489a9	luck	Chúc may mắn lần sau!	🥲 500 Internal Server Error: Hệ thống không thể xử lý độ xui này!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
673873c9-b330-4f25-b1f5-99345acc5a38	luck	Chúc may mắn lần sau!	🥲 Nhân phẩm âm điểm, thử lại kèo sau nha!	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
51771b8c-6efb-430e-a264-15c96d9ef839	riddle	Joke of the day	Sushi nói gì khi gặp con ong 	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 15:51:23.489219+07	2026-12-02 21:22:19.895392+07	wasabee
b25fab97-7448-45d6-97ce-0f9116d685b5	joke	Quote of the day	Bạn làm được tôi mừng cho bạn\nBạn làm tất cả tôi mừng cho tôi 	\N	\N	\N	\N	3	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 16:12:44.854996+07	2026-12-02 21:22:19.895392+07	\N
66e46820-aef5-469d-b2b6-c043d8af8dad	luck	Chúc may mắn lần sau!	🫡 Xin chúc mừng! Đã mở khóa thành tựu: Người chơi hệ kiên nhẫn!	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
4b10892e-4ec1-41fc-a0b3-b88e416fa886	voucher	Voucher	Mã giảm giá 50% shopee express (lấy được ở fanmeeting)	\N	\N	hand	1	1	5	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 16:13:25.572905+07	2026-12-01 16:25:01.418+07	\N
64cb3b3b-fedf-4d4e-90e4-3ec02a666bf7	voucher	Voucher Haidilao	giảm 50k	\N	\N	hand	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 17:18:11.147055+07	2026-12-01 17:19:08.25+07	\N
ddfc2831-3af8-455e-b35a-10638af14b0b	present	Noel Hat Coaster		\N	gifts/49239f14-74b7-400d-812e-2035b519232c.webp	\N	1	1	5	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 15:19:47.66778+07	2026-12-01 16:28:18.656+07	\N
cbe6ca75-1940-43fe-82d6-459864100d53	luck	Chúc may mắn lần sau!	🫡 Permission denied: Vui lòng liên hệ admin để được cấp quyền may mắn!	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
945e08d7-3186-4ee6-97d4-d73fa4efa3f0	present	Snowman Coaster	Chúc bạn sớm tìm được Snowman/Snowgirl 	\N	gifts/46b85f52-e461-46b6-b6b2-b9cc6847a91a.webp	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 15:17:30.129442+07	2026-12-02 18:14:11.747+07	\N
e5254508-1226-471b-bd59-d70341236e4c	riddle	Joke of the day	Con gà bận rộn sẽ nói gì ?	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 15:54:38.888046+07	2026-12-02 21:22:19.895392+07	Cục task, cục task
fce1f573-c484-46b0-9b27-90cc55f3a1f0	luck	Chúc may mắn lần sau!	🐛 It's not a bug, it's a feature: Không trúng quà là tính năng, không phải lỗi!	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
0830b58a-29d8-4ca4-ae9e-b6685a7e92aa	luck	Chúc may mắn lần sau!	😭 Rollback completed: Mọi hy vọng đã được khôi phục về con số 0!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
070fb8b0-00d8-4401-94fd-98f7f3328401	luck	Chúc may mắn lần sau!	🤡 Access Denied: Chưa đủ quyền để nhận quà!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
46fb58f5-cc4e-48c8-a429-1fd5c50b7ad4	luck	Chúc may mắn lần sau!	🫠 Timeout: Chờ may mắn quá lâu, kết nối đã bị ngắt!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
ea2ac88a-2565-4f04-a5ac-e6ce670a1789	luck	Chúc may mắn lần sau!	💻 Git push rejected: Vũ trụ từ chối cập nhật vận may!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
f4ec46c6-6396-4231-89bf-3e05e3ddc449	luck	Chúc may mắn lần sau!	🔥 CPU 100%: Đã dùng hết công suất để... trượt giải!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
495bf2cc-ecb4-466d-960f-accf2cda4a6e	luck	Chúc may mắn lần sau!	🥹 Connection refused: Thần tài từ chối kết nối!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
450661b7-5e7f-481b-967b-d2e5c84a30b8	luck	Chúc may mắn lần sau!	💀 Out of Memory: Bộ nhớ đầy hy vọng, không còn chỗ chứa quà!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
e89fd635-3120-48ab-82ee-7a8c15d7cc2c	luck	Chúc may mắn lần sau!	🤡 Merge Conflict: Nhân phẩm và giải thưởng không thể hợp nhất!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
a51063d0-2f68-4694-9d4a-2d9fc1576846	luck	Chúc may mắn lần sau!	🫠 Retry limit exceeded: Đã thử hết số lần được vũ trụ cho phép!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
c334d6bd-a712-49a2-9cee-8de495360f11	luck	Chúc may mắn lần sau!	🐧 Bug cannot reproduce: Người khác trúng bình thường, riêng trường hợp này thì chịu!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
d9aa40c8-1483-4377-b746-373b8d9d575d	luck	Chúc may mắn lần sau!	😎 Works on my machine: Trên máy dev thì trúng, lên production lại xịt!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
cd06b412-2233-412c-b6cf-f6774aa884f8	luck	Chúc may mắn lần sau!	🎅 Code Review Rejected: Ông già Noel đã review và yêu cầu cải thiện nhân phẩm!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
04564e59-4395-4589-9b5a-2e3923dc0c3a	luck	Chúc may mắn lần sau!	💀 Nhân phẩm còn nhiều bug hơn code chưa qua QA!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
cb7a22e1-7d7e-4b8f-903e-21fe7ab9c018	luck	Chúc may mắn lần sau!	🤣 Quà đã được assign, nhưng ticket không thuộc sprint này!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
bcbb7eea-36b1-4164-b835-1659805fd983	luck	Chúc may mắn lần sau!	🥲 Đã thử restart vận may chưa? Không được thì cài lại nhân phẩm!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
bb9c8da5-db4d-4093-a3a7-5579bb7cff80	luck	Chúc may mắn lần sau!	🔥 Không trúng quà là expected behavior. Ticket closed, won't fix!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
292d184a-a5a2-4103-b19c-69882675a526	luck	Chúc may mắn lần sau!	🐛 Bug detected: Phát hiện lỗi nghiêm trọng trong module nhân phẩm!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
9cb7b04d-f119-4a53-a65c-a2a31852ef93	luck	Chúc may mắn lần sau!	💀 404 Luck Not Found: Vận may đã bị xóa khỏi server!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
dbe9ba78-2c4e-43c3-ae8b-c8a9b8e80258	luck	Chúc may mắn lần sau!	🤡 Hotfix failed: Đã cố cứu vớt nhân phẩm nhưng không thành công!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
8cd97fcf-4bed-4f8e-85a9-2abcafc9d817	luck	Chúc may mắn lần sau!	🫠 Database returned 0 rows: Không có quà, không có ngoại lệ!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
65e0d382-4510-4402-9102-6a09a0ddd007	luck	Chúc may mắn lần sau!	🔒 403 Forbidden: Tài khoản hiện tại không đủ độ may mắn!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
6f6e8c2f-32af-4174-aa5e-51153790ee08	present	Singum Doublemint	Singum Doublemint với chiết xuất bạc hà cực mạnh, thổi bay mùi bún đậu mắm tôm, cho bạn tự tin 'chém gió' suốt cả ngày. \nDoublemint - 'Chém' cả khách 'chém' cả đồng nghiệp!	\N	gifts/59c80dbc-7864-41f8-8137-49978307c588.webp	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 21:31:02.415625+07	2026-12-02 21:31:02.415625+07	\N
ca40f85d-b739-4614-9e55-eccd2c613386	luck	Chúc may mắn lần sau!	🚨 Production issue: Tình trạng không trúng quà đang diễn ra trên diện rộng!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
dc52c1bd-2e7d-4725-986c-b14b2bbf4960	luck	Chúc may mắn lần sau!	🥲 Pending approval: Quà đang chờ duyệt, nhưng chắc sếp chưa ký!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
cbc07c6f-209e-4b56-ab70-ce85be81a0df	luck	Chúc may mắn lần sau!	🤣 SELECT * FROM luck: Query thành công, trả về 0 records!	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
7261a3a7-93fa-4e65-83ee-ef203d78ad17	joke	Quote of the day	Thất bại lần này sẽ là động lực giúp chúng ta quen dần với những thất bại sau.\n-Đức Nhân Tâm-	\N	\N	\N	\N	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 16:16:55.665075+07	2026-12-02 21:22:19.895392+07	\N
c185c6d9-9f73-40c0-9c89-c1f46d9386c7	luck	Chúc may mắn lần sau!	🤡 Đi làm vì đam mê, trượt quà vì nhân phẩm!	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
3047f74e-011c-4d0f-bae0-dad132268ed0	luck	Chúc may mắn lần sau!	💀 Đã cố gắng hết sức nhưng sếp may mắn không duyệt!	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
d8e1f707-8601-4828-95ef-89d2ec409a89	present	Cánh gà chiên giòn	Chắp cánh cho ước mơ của bạn!	\N	gifts/35d29265-2ef2-4515-8a7a-7558f6b5e601.webp	\N	2	0	2	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 21:32:36.692861+07	2026-12-02 21:32:36.692861+07	\N
72c82b00-bf39-4496-ab17-6e27402cee72	luck	Chúc may mắn lần sau!	🥲 Đi làm 8 tiếng chưa đủ khổ, bốc quà cũng không tha!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
42be2761-c0d5-4231-9ac2-df512d9cfe84	luck	Chúc may mắn lần sau!	💻 System overloaded: Quá nhiều người may mắn, server không còn slot cho trường hợp này!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
e3b555ca-fab1-4232-ab24-812be4991f43	luck	Chúc may mắn lần sau!	🤣 QA Passed, Luck Failed: Hệ thống chạy ngon, chỉ có vận may là không!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
788769b8-2842-4a43-958f-352405071d50	luck	Chúc may mắn lần sau!	🎁 Feature not available: Tính năng trúng quà hiện chưa hỗ trợ tài khoản này!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
87b1de33-fe10-40b4-ab9f-d9cd5b6dc22d	luck	Chúc may mắn lần sau!	🥲 KPI tháng này chưa đạt, KPI trúng quà cũng fail!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
bd687dbf-0dc1-4ac3-98ba-3ca27c7b6fb9	luck	Chúc may mắn lần sau!	☕ Cà phê có thể cứu deadline, nhưng không cứu được vận may!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
757ab089-d859-4932-94df-0843f48c92e7	luck	Chúc may mắn lần sau!	📊 Báo cáo kết quả: Tỷ lệ trúng quà đạt 0%, tỷ lệ thất vọng đạt 100%!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
41a108e6-04cf-424b-abb1-4134c273465f	luck	Chúc may mắn lần sau!	🫠 Thưởng Tết chưa thấy, thưởng Noel cũng không có!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
0ab7944d-ee6e-445d-b89b-e5718b575ad1	luck	Chúc may mắn lần sau!	🥹 Đồng nghiệp đã có quà, còn mình có thêm động lực đi làm!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
f8f65f95-d315-4a3e-b45f-effd8a95389f	luck	Chúc may mắn lần sau!	📅 Hẹn gặp lại ở kỳ review nhân phẩm tiếp theo!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
cec28df4-091d-4983-b968-aac3a1ceecf1	luck	Chúc may mắn lần sau!	💸 Lương chưa về, quà chưa trúng, cuộc đời đúng là hai bàn tay trắng!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
e6d07172-9fa0-455c-b423-e4d87685cd13	luck	Chúc may mắn lần sau!	📢 Xin thông báo: Đơn xin trúng quà đã bị từ chối không cần lý do!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
339ec904-c865-48ff-b366-1ac8f1059bad	luck	Chúc may mắn lần sau!	☕ Chắc phải tăng ca tích đức mới mong có quà!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
8827060f-5528-4e2e-b8a2-5ca95ffbd379	luck	Chúc may mắn lần sau!	🤡 Người ta đi làm để kiếm tiền, mình đi bốc quà để kiếm thêm thất vọng!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
bd608392-ec78-4fd0-8c8c-a89e3bbfb5ee	luck	Chúc may mắn lần sau!	🎁 Quà thưởng không thuộc về mình, nhưng deadline thì luôn nhớ đến mình!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
e8d36a3d-58b4-40ca-88e4-9d2495e7b72e	luck	Chúc may mắn lần sau!	🫠 Hôm nay không có quà, mai vẫn phải đi làm. Đời là thế!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
b4088189-a443-42a7-a93d-28c28f70cab8	luck	Chúc may mắn lần sau!	🫡 Chúc mừng đã hoàn thành xuất sắc nhiệm vụ: Tham gia nhiệt tình, ra về tay không!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
1023d9dc-a617-4264-92be-95e7f6d5bfb6	luck	Chúc may mắn lần sau!	⚔️ Nhân phẩm chưa đủ cấp độ để mở khóa vật phẩm huyền thoại!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
83cd25b3-d474-4f24-8c27-be0365f49d56	luck	Chúc may mắn lần sau!	🎮 Gacha thất bại! Xin hãy tích thêm đá để quay banner tiếp theo!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
483581d3-2a7c-471e-98f4-4ba5acf0893f	luck	Chúc may mắn lần sau!	🐉 Dragon Ball đã thu thập đủ 7 viên, nhưng điều ước trúng quà bị từ chối!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
a10d8aa6-18a2-4f78-80bd-4e00da8e2ae4	luck	Chúc may mắn lần sau!	👹 Nhân phẩm hiện tại đang ở cấp độ NPC, chưa đủ sức đánh boss!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
3793ee10-702c-49a1-9de3-6a59b6049adf	voucher	Voucher Poker	Một lượt chơi Poker, tính theo giá trị tại thời điểm tham gia. \nCó thể sử dụng cho lượt chơi đầu hoặc lượt hồi sinh.	\N	\N	code	2	0	2	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 12:52:54.930352+07	2026-12-02 21:22:19.895392+07	\N
5dd8f28d-f5e0-433b-a0dd-b8d44fd94f1d	joke	Quote of the day	Chỉ cần có niềm tin thì không phải việc gì cũng làm được.\n                                                                                                                                                      - Đức Nhân Tâm-	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 15:55:35.809437+07	2026-12-02 21:22:19.895392+07	\N
d3f97aca-3532-4720-bd93-de6182db0996	luck	Chúc may mắn lần sau!	🎮 Đã tiêu hao toàn bộ mana nhưng vẫn không triệu hồi được phần thưởng!	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
f98d1df5-5315-4143-ba34-38fb19378a28	luck	Chúc may mắn lần sau!	🥲 Đề nghị làm đơn xin nghỉ phép để đi tìm vận may!	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
366fcd52-d294-4e61-8eb9-67647900001d	joke	Quote of the day	Đi qua những ngày mưa thì dễ bệnh hơn những ngày nắng 	\N	\N	\N	\N	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 16:07:21.284916+07	2026-12-02 21:22:19.895392+07	\N
37c86ac5-13fa-46a4-97d4-5fd5df27ef19	phone_card	Thẻ điện thoại	Viettel	\N	\N	hand	1	1	200	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 16:19:07.797357+07	2026-12-01 16:46:33.28+07	\N
0db38760-fbd0-4102-a19d-6c4c0c6cd533	present	Keyring Christmas Tree		\N	gifts/56f74b23-4ed2-4f61-8031-0f70533c99a6.webp	\N	1	1	100	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 15:28:20.591294+07	2026-12-01 16:47:16.576+07	\N
c5dd2859-99df-40ac-8181-00fea509d81e	present	Fruit Roll Chanh Táo	Hương vị bí ẩn!\nBiến mất khỏi mọi gian hàng!\nNếu trúng vui lòng gọi hội Admin chúng tôi ra thưởng thức cùng nhé 🤤	\N	gifts/bb301516-0e19-4ccb-89e3-a42f42c31957.webp	\N	2	0	2	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 21:36:06.278795+07	2026-12-02 21:36:17.592+07	\N
09619da9-a176-4782-ae2c-c887f71d4aff	present	Vòng tay Custom	Design tùy duyên.\nTên ai tùy ý bạn.	\N	gifts/40b63f30-7ebd-4ff0-8c24-df9606abec9e.webp	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 12:57:14.639825+07	2026-12-03 00:33:21.166+07	\N
4ca06c24-2fa3-461e-9ab6-c36091e6cb91	luck	Chúc may mắn lần sau!	🤡 Đúng nhận sai cãi, hôm nay không có quà thật!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
7ecf53ca-50ca-45d2-86b9-74684da7a457	luck	Chúc may mắn lần sau!	🐎 Bá khí!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
fafc1849-9048-4ecf-87c5-af71de26ff40	luck	Chúc may mắn lần sau!	✨ Chưa đến lượt thức tỉnh sức mạnh tiềm ẩn! Hẹn arc tiếp theo!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
86c7fd5b-df79-4abb-aadf-28ea2aebc74c	luck	Chúc may mắn lần sau!	🗡️ Quest thất bại! Phần thưởng lần này là một vé quay về làng tân thủ!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
92f45a08-1e90-42f5-9cb6-3883cb7d1b51	luck	Chúc may mắn lần sau!	💀 Game over! Nhân phẩm đã hết HP, vui lòng hồi sinh ngày mai!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
4d31cc74-4c62-4257-9c39-3a5cd1f401d3	luck	Chúc may mắn lần sau!	🎁 Loot box mở ra... một bầu trời thất vọng!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
685a6b27-b9df-40f4-82fe-5478ff4efbfc	luck	Chúc may mắn lần sau!	🤡 Skill né quà được kích hoạt thành công!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
ba769b2c-7ce6-4718-a230-cea86524f34a	luck	Chúc may mắn lần sau!	⚔️ Đã vào trận với 100% quyết tâm, ra về với 0% phần thưởng!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
4fa04400-6baf-4db0-afd1-2b0644c6b503	luck	Chúc may mắn lần sau!	🔥 Lag quá! May mắn đã chạy trước một bước!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
6046baf6-6bb8-4048-8821-030f9e3a738b	luck	Chúc may mắn lần sau!	🏆 Congratulations! Đã hoàn thành nhiệm vụ phụ: Ngắm người khác nhận quà!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
fa0098ae-8b80-4342-81f1-399065ebca9c	luck	Chúc may mắn lần sau!	🤡 Skill issue! Có thể do kỹ năng, cũng có thể do nhân phẩm!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
2b3b7502-e1ce-44ea-b213-0781d22cc5ce	luck	Chúc may mắn lần sau!	🔥 Buff damage thì dễ, buff nhân phẩm mới khó!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
5bfd301a-3352-4de1-9985-cafee2352416	luck	Chúc may mắn lần sau!	🏆 Top 1 bảng xếp hạng trắng tay, không ai vượt qua nổi!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
4ff9240e-398f-466e-ace2-7912df27ba1b	luck	Chúc may mắn lần sau!	🤡 Đi làm thì đúng giờ, trúng quà thì sai thời điểm!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
0a6ed219-385e-4afc-9371-65cd22e862c1	luck	Chúc may mắn lần sau!	🎄 Thưởng Noel chưa có, thưởng thức nỗi buồn trước nhé!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
aab0f6c7-164a-497b-911c-7699ca2e4607	luck	Chúc may mắn lần sau!	🥲 Số nó khổ thế đấy, đến cái quà cũng chẳng thương!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
081d41c9-d639-4220-a57d-0906c1bae216	luck	Chúc may mắn lần sau!	💀 Đen thôi, đỏ quên đường về!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
4220e37f-4f13-4da1-bbe7-64b9976704f7	luck	Chúc may mắn lần sau!	🎁 Có duyên thì gặp, có phận thì trúng. Còn đây thì chịu rồi!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
638cf246-5b68-4540-9d35-cd58bb761a5b	present	Christmas Tree Coaster	Chúc bạn có mùa Giáng sinh an lành bên tách cafe ấm hoặc ly trà nóng\nChứ làm gì có Gấu mà ở bên hẹ hẹ	\N	gifts/cd11bce1-b9a7-4ac0-b4b1-c405d2d9a6b9.webp	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 14:03:00.992672+07	2026-12-02 18:14:32.507+07	\N
c2a9d6d1-033d-41de-8a61-13d25a695f34	luck	Chúc may mắn lần sau!	🍀 Chắc phải đi lễ đầu năm, chứ vía này căng quá!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
72d62e6d-4198-462e-8ef5-bffa58106587	luck	Chúc may mắn lần sau!	🐧 Thôi, về làm cốc trà đá cho nó tỉnh người!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
a8e13d2e-a1d7-4c9b-87f8-cb7a42202dd4	luck	Chúc may mắn lần sau!	🤡 Ủa alo? Công bằng ở đâu? Nhân phẩm ở đâu?	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
fbd80644-5481-44dd-bfd9-dc6c19404628	present	Bờm Tuần lộc	Hóa Tuần lộc vào Giáng sinh này nhé!	\N	gifts/21086947-ac42-44ac-892c-2e1458cd4627.webp	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 13:01:07.275461+07	2026-12-02 21:22:19.895392+07	\N
e4c5ccf4-f82b-4da2-a72d-9f08039ff51d	present	Fruit Roll Chanh Dâu	Hương vị bí ẩn!\nBiến mất khỏi mọi gian hàng!\nNếu trúng vui lòng gọi hội Admin chúng tôi ra thưởng thức cùng nhé 🤤	\N	gifts/660de376-6827-4725-9c05-7e98d14d0c01.webp	\N	2	1	2	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 21:37:45.710665+07	2026-12-02 21:38:01.832+07	\N
3633510f-1c13-4874-b914-9d1e14c0a14b	luck	Chúc may mắn lần sau!	🎅 Ôi không! Ông già Noel đã nhìn thấy bạn... nhưng quyết định đi tiếp. Hẹn bạn lần sau nhé!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
f92e2acc-5938-40a8-981d-b6efb612df14	present	Số Xé	Dokidoki\nFuwafuwa\nHane pyon pyon	\N	gifts/916e9619-c806-43bc-8dd3-831d8b5fe0ec.webp	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 13:14:28.077066+07	2026-12-02 21:22:19.895392+07	\N
9a360465-1c77-4db0-9a79-af6d5436a2a2	present	Cube Milo siêu to khổng lồ	Optimized Edition!\nTinh gọn trong thiết kế, tối ưu hóa trải nghiệm. 	\N	\N	\N	25	0	25	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 21:43:50.616045+07	2026-12-02 21:43:50.616045+07	\N
215af7ec-2af5-4b69-9379-ace45beaa315	luck	Chúc may mắn lần sau!	🎁 NULL Pointer Exception: Quà tồn tại, nhưng người nhận thì NULL!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
9bf275b0-b5a6-49c3-8b4d-70fd8220c94d	present	Kẹp sách	Tri thức lên bạn!	\N	gifts/4937dabc-9e82-4efe-8704-6b4746c12504.webp	\N	2	0	2	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 13:15:32.606318+07	2026-12-02 21:22:19.895392+07	\N
3330055f-091e-4171-a04c-d1e23e216c04	present	Zai Zai vị Xoài		\N	gifts/5fae5101-dbd9-4813-9832-46b658186e49.webp	\N	2	1	2	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 21:48:43.709429+07	2026-12-02 21:48:43.709429+07	\N
62100cc8-2827-4f26-b7bf-8c5a0ee264ca	present	Khăn giấy	Lau nước mắt đi và bước tiếp.\nHoặc lau nước mắt cho đứa không trúng thưởng ngồi cạnh bạn.	\N	gifts/d1372f20-0839-4354-b006-18e1ca644b1f.webp	\N	2	0	2	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 13:18:04.513636+07	2026-12-02 21:22:19.895392+07	\N
027714d2-711f-4433-b31f-eec6be22d691	present	Zai Zai vị Dâu		\N	gifts/5fae5101-dbd9-4813-9832-46b658186e49.webp	\N	2	0	2	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 21:52:43.902471+07	2026-12-02 21:52:43.902471+07	\N
63313eb2-680f-453d-aed2-041336ac2db5	present	Zai Zai vị Khoai môn		\N	gifts/5fae5101-dbd9-4813-9832-46b658186e49.webp	\N	2	0	2	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 21:52:43.902471+07	2026-12-02 21:52:43.902471+07	\N
46ac8ff0-d08a-4c6b-acf2-c14d0b8eb4db	present	Zai Zai vị Đào		\N	gifts/5fae5101-dbd9-4813-9832-46b658186e49.webp	\N	2	0	2	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 21:52:43.902471+07	2026-12-02 21:52:43.902471+07	\N
dec1301e-432a-4c16-843d-d19ac8eb4b1a	present	Zai Zai vị Trân châu Hồng Trà		\N	gifts/5fae5101-dbd9-4813-9832-46b658186e49.webp	\N	2	0	2	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 21:52:43.902471+07	2026-12-02 21:52:43.902471+07	\N
fbaa7650-5eba-4aa6-9df4-878ba0224a31	present	Zai Zai vị Trân châu Matcha		\N	gifts/5fae5101-dbd9-4813-9832-46b658186e49.webp	\N	2	0	2	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 21:52:43.902471+07	2026-12-02 21:52:43.902471+07	\N
ae7617ab-184b-4b4a-9514-5279936112d4	present	Zai Zai vị Chanh leo		\N	gifts/5fae5101-dbd9-4813-9832-46b658186e49.webp	\N	2	0	2	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 21:52:43.902471+07	2026-12-02 21:52:43.902471+07	\N
19d75453-f356-48a0-bb40-f8c43eaef9f9	present	Zai Zai vị Trân châu Đường đen		\N	gifts/5fae5101-dbd9-4813-9832-46b658186e49.webp	\N	2	0	2	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 21:52:43.902471+07	2026-12-02 21:52:43.902471+07	\N
072e1b3b-7fdb-4732-a1b3-e3ad6d74f164	luck	Chúc may mắn lần sau!	💅 Không có quà nhưng vẫn phải slay!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
9faa0a6b-b2fa-475a-a6ad-c1de9ba89cd9	luck	Chúc may mắn lần sau!	🤌 Đỉnh nóc, kịch trần, bay phấp phới... nhưng không có quà!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
c3346349-5efb-4755-8d02-0b148eec2680	luck	Chúc may mắn lần sau!	🥹 Có những thứ không thuộc về mình, ví dụ như phần quà này.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
99d95260-c4c6-41f2-baf6-42ab09ceacf2	luck	Chúc may mắn lần sau!	🥲 Đời người có ba thứ không thể cưỡng cầu: tình yêu, tiền bạc và phần quà Noel.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
f1d35a1c-d509-42ee-a46f-15d53ddf0d08	luck	Chúc may mắn lần sau!	💀 Có những thứ mất đi rồi sẽ tìm lại được, riêng vận may thì chưa chắc.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
bb28f7c6-4611-48a7-b28b-3455de9278b9	luck	Chúc may mắn lần sau!	🍀 Người thành công luôn có lối đi riêng, người không trúng quà luôn có lý do riêng.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
bca9c407-49b9-4347-be31-d0f57df1a9a4	luck	Chúc may mắn lần sau!	🤡 Đừng buồn vì hôm nay không nhận được quà, hãy vui vì ngày mai vẫn còn cơ hội thất vọng.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
f2ba16bf-1b3d-47c4-b174-5366114c06d8	luck	Chúc may mắn lần sau!	🫠 Có công mài sắt có ngày nên kim, có công bốc quà chưa chắc có ngày trúng.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
c9160fcd-3d79-43b7-a0d5-508c2a5f9ca6	luck	Chúc may mắn lần sau!	💸 Tiền không mua được hạnh phúc, nhưng ít nhất tiền có thể tự mua quà cho mình.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
a681b797-c54c-40db-8e56-2d40e2fa7a84	luck	Chúc may mắn lần sau!	🧘 Khi cánh cửa này đóng lại, hãy nhớ rằng cửa hàng vẫn đang mở.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
d36759fd-98d2-4ff7-a1c4-dbd5f0f6e5b5	luck	Chúc may mắn lần sau!	🐧 Sông có khúc, người có lúc, còn hôm nay thì đen đủi có thừa.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
fe092f45-5f76-4df2-be98-6036ba68497a	luck	Chúc may mắn lần sau!	🤡 Đừng so sánh bản thân với người khác, vì người ta có quà còn mình có trải nghiệm.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
aed53319-c454-4c1a-940b-e7d8b9a60c63	luck	Chúc may mắn lần sau!	💸 Muốn biết lòng người sâu cạn, hãy nhìn cách họ chia quà.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
84ed4f67-b9f7-4b4a-bf8f-d19858d499fa	luck	Chúc may mắn lần sau!	🫠 Trên đời này, thứ khó đoán nhất không phải lòng người mà là thuật toán bốc thăm.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
9d5c27cc-8274-4da4-97fa-59c73f6a0967	luck	Chúc may mắn lần sau!	🐧 Khi cuộc đời cho bạn quả chanh, hãy pha nước chanh. Khi cuộc đời không cho bạn quà, hãy tự mua!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
02b4235a-97ba-4e38-b219-9b322c270a2d	luck	Chúc may mắn lần sau!	🏆 Thành công không phải là luôn chiến thắng, mà là vẫn mỉm cười khi người khác bóc được quà!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
04ee7abc-d995-4353-9627-ada3c180ecb6	luck	Chúc may mắn lần sau!	🎵 Là-là-là-là lần người nói chẳng phải anh thì chẳng ai.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
cb14993b-b6b2-4e3d-b0c4-8c5cbcdf6d86	luck	Chúc may mắn lần sau!	🎵 Ước gì có thể quay ngược thời gian để một lần nữa được chạm đến điều mình mong muốn.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
e971b7c5-2327-4020-8299-ce7a2290fbad	luck	Chúc may mắn lần sau!	🎵 Có lẽ chúng ta chỉ có thể đứng nhìn những điều đẹp đẽ thuộc về người khác.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
f7a138f6-f2d4-4eca-ad4b-bfdb875f6b2d	luck	Chúc may mắn lần sau!	🎵 Chờ đợi mãi một điều, cuối cùng nhận lại chỉ là khoảng không.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
4c771ee9-ef82-4a2c-954b-258be60cd8c8	luck	Chúc may mắn lần sau!	🎵 Ngày hôm qua còn hy vọng, hôm nay chỉ còn lại những tiếc nuối.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
88f16bf6-1e5b-4852-a203-b7f605e7e32c	luck	Chúc may mắn lần sau!	🎵 Có những điều tưởng chừng rất gần, nhưng cuối cùng lại chẳng thể thuộc về mình.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
3f6553af-14da-48b2-8c1d-0e33e9e3fd07	luck	Chúc may mắn lần sau!	🎵 Sau tất cả những mong chờ, hóa ra điều nhận được vẫn là hai bàn tay trắng.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
a458003a-c035-4d06-b502-adf08737038a	luck	Chúc may mắn lần sau!	🎵 Có những cuộc gặp gỡ chỉ để nhận ra rằng mình chẳng có duyên với nhau.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
72bf3783-27bc-47e3-9164-282ebac44d3e	luck	Chúc may mắn lần sau!	🎵 Thôi đành cất những mong chờ vào một góc, hẹn một ngày may mắn khác.	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
748d8b70-eee7-4701-9ac8-b52e5102dc89	luck	Chúc may mắn lần sau!	📉 Hiệu suất làm việc ổn định, hiệu suất trúng thưởng chạm đáy!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
2aad5343-1fe6-4582-be99-7809e0da314f	luck	Chúc may mắn lần sau!	🧎 Xin cúi đầu trước độ đen của ngày hôm nay.	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
59481584-3f34-48e9-a14c-7a17de0abf76	luck	Chúc may mắn lần sau!	🧘 Đời là bể khổ, qua được bể khổ thì... đến lượt bể tiếp theo.	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
e0b36845-d0ae-4c45-8c7b-9751abc16c1b	luck	Chúc may mắn lần sau!	🎁 Cuộc sống là những sự lựa chọn, nhưng đôi khi lựa chọn lại không chọn mình.	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
40716747-6e84-43ab-9bfb-a64fb7ebc677	luck	Chúc may mắn lần sau!	🎁 Cuộc đời công bằng lắm, ai cũng có cơ hội... chỉ là không phải cơ hội trúng quà.	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
7d77cb19-5a8e-453d-9348-cc0d1ed5eb9b	luck	Chúc may mắn lần sau!	🤡 Người ăn không hết, kẻ lần chẳng ra. Đời nó thế!	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
4c92e930-0ce7-4586-baaf-9ce18e101a4f	luck	Chúc may mắn lần sau!	🥲 Đã manifest rất nhiều nhưng vũ trụ vẫn chưa phản hồi.	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
02c809e6-8343-4603-92d9-560ee6367ad4	luck	Chúc may mắn lần sau!	🎵 Đôi khi điều đau lòng nhất là nhìn thấy người khác có được thứ mình mong muốn.	\N	\N	\N	1	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
f071d532-d79e-4f7d-b971-fe0aae329a97	luck	Chúc may mắn lần sau!	🥂 Tuyệt vời, uống nào!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
91fb2fe1-eb78-4ee8-b0e2-6e5ad03c48f3	luck	Chúc may mắn lần sau!	🎄 Deploy failed: Vận may chưa thể lên production!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
6ac0d465-9c36-4d33-91ec-7b0421cce695	luck	Chúc may mắn lần sau!	🚀 CI/CD Pipeline Failed: Build hy vọng thành công, deploy quà thất bại!	\N	\N	\N	1	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 13:02:48.383982+07	2026-12-01 13:02:48.383982+07	\N
b5e678d7-043b-4916-9ad9-6cb90f98bf82	song	Bài hát tặng bạn		/uploads/songs/NhuMotNguoiRung.mp3	\N	\N	\N	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 16:10:54.583953+07	2026-12-02 21:22:19.895392+07	\N
55bce921-35ce-4960-b6bb-da3659abdae8	joke	Quote of the day	Người khôn ăn nói nửa chừng\nNgười dại đang nói nửa chừng thì quên\n-Đức Nhân Tâm-	\N	\N	\N	\N	0	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 16:08:50.648091+07	2026-12-02 21:22:19.895392+07	\N
467c5451-adcb-4a81-90df-ccfdd981a3c5	joke	Quote of the day	Có nhiều việc cứ nghĩ là khó\nNhưng đến lúc bắt tay vào làm mới thấy là ko làm đc \n-Đức Nhân Tâm-	\N	\N	\N	\N	1	1	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-01 16:10:52.618769+07	2026-12-02 21:22:19.895392+07	\N
b6ec398b-c116-44cb-8ecb-8b8a5fc01854	present	Bim bim tuổi thơ		\N	gifts/7166856b-f840-4bbd-98e6-526747bd42c4.webp	\N	12	1	12	visible	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 21:19:23.669618+07	2026-12-02 21:22:19.895392+07	\N
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sessions (id, user_id, created_at, expires_at, last_seen_at, user_agent) FROM stdin;
182048c229acf07e5dcb2426c7ffb44cffc9ffdd418061cf9d18d7fc40025f38	e647e6e5-3c83-4f98-8916-6ec99fc6647f	2026-12-03 10:22:20.025799+07	2027-04-02 10:22:20.022+07	2026-12-03 10:22:20.025799+07	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36
c2836f6caafff6b4ba99a9d9e1c76753a9245bb85423ddb7aad53a35d425d48d	97a93384-0c68-44d6-ad20-b81237cd5dc4	2026-12-02 09:41:44.686516+07	2027-04-01 09:41:44.685+07	2026-12-02 09:41:44.686516+07	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36
376465c124738174df865ed30a7241f280d623a8251540f5946229df3830c6fa	111d5658-27c1-41d6-a615-dec261fafb88	2026-12-01 13:25:56.40185+07	2027-03-31 13:25:56.4+07	2026-12-02 13:48:33.776+07	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36 Edg/157.0.0.0
06131441280321ab6c1b4d4f261d9bfea4054a486da2e7e3a33258a0d3f12b9a	c5252437-1a7d-4412-9701-8995695e5eb1	2026-12-01 17:44:50.683457+07	2027-03-31 17:44:50.682+07	2026-12-01 17:44:50.683457+07	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36
e3fd7d868ab45ac7c7c39bdd03264799fc214725744486b9eda6b9ca3f8c8dea	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-03 11:50:07.021064+07	2027-04-02 11:50:07.019+07	2026-12-03 11:50:07.021064+07	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0
0b98168658ed1afbbbf42c6903c60f0f503128627041e4731c22c88df523c8fb	97a93384-0c68-44d6-ad20-b81237cd5dc4	2026-12-03 09:32:08.685701+07	2027-04-02 09:32:08.681+07	2026-12-03 11:56:11.475+07	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36
d92dfb007161a904de97b3b003dc93603dec689a482fcdfcecd672be3a6c8cad	c64fb878-7358-4cf1-bf33-76dd19201d6f	2026-12-01 16:25:27.026796+07	2027-03-31 16:25:27.026+07	2026-12-03 09:29:14.752+07	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36
f1b61bd5fee559f85bdeed4f4fccbba2abc63fb5081320abe5809fd277a53ee5	6a32266d-7329-435f-b065-e99b5ae1f34e	2026-12-01 17:05:46.280739+07	2027-03-31 17:05:46.28+07	2026-12-03 09:30:22.453+07	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36
3d52be77d99cf0fd2ee025069943b3f5e8ee9727b03a2c204a09e568d62ee536	a87ba187-5a1d-424c-b8f9-5905f9f307a3	2026-12-01 17:13:38.388065+07	2027-03-31 17:13:38.387+07	2026-12-04 17:04:18.621+07	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36
bc73ac98e62945e9b48e335dde27ceaa14dfc6a59298ef054352e49dbb36af01	736c0cb2-373b-4444-8c97-1c48424549a6	2026-12-02 16:32:00.464365+07	2027-04-01 16:32:00.464+07	2026-12-03 09:34:38.204+07	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36
00018d5779674434be5337b48f5919ba31b4f835bc0d337a6e3a49c39b7bd065	1e17367e-7937-4d56-9313-0068ea12b732	2026-12-01 16:19:59.616025+07	2027-03-31 16:19:59.615+07	2026-12-03 09:35:35.479+07	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36
27a59d8bebe120bee3b96c9477e5c5a97db4f9eb2c9df83cc4e56384f0848609	593c8ce9-2ec5-4b90-a38c-9cd45def1c93	2026-12-02 21:03:31.075591+07	2027-04-01 21:03:31.074+07	2026-12-02 21:03:31.075591+07	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0
2f52a75163033ee584e4ff84fd9e5887af939c283389043551f0940aff816e81	6be890d9-4551-42c7-8037-8578a01b2fc6	2026-12-01 17:38:21.667974+07	2027-03-31 17:38:21.667+07	2026-12-03 10:10:14.801+07	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36
e1432ab81905cb0f961374a153d58621ee81a003a766c83f1b3fd20f23957000	3ec03ab2-75cd-4d4a-89e8-3ebfa60c3cf7	2026-12-01 17:05:03.942438+07	2027-03-31 17:05:03.942+07	2026-12-03 10:14:59.54+07	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36
\.


--
-- Data for Name: settings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.settings (key, value, updated_at, updated_by) FROM stdin;
calendar_start_day	1	2026-12-01 13:06:55.891696+07	593c8ce9-2ec5-4b90-a38c-9cd45def1c93
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, username, username_lower, password_hash, display_name, avatar_path, interest_tags, interest_note, role, notice_seen_version, created_at, updated_at) FROM stdin;
a87ba187-5a1d-424c-b8f9-5905f9f307a3	mihtran	mihtran	scrypt$16384$8$1$egfSDUugJRteD22JWpJ0ig==$KgfaT6ToxPdjIZ0LIIrloqoG91/xUETfPnH5lsC7B3M=	mihtran	\N	{}		participant	1	2026-12-01 17:05:31.123569+07	2026-12-01 17:13:23.306+07
1e17367e-7937-4d56-9313-0068ea12b732	nguoingheokho	nguoingheokho	scrypt$16384$8$1$HK5DKoQGhXA0uHtt7JP6QA==$yO4pLvD+GDc7b0NeXzAzWBM0S/5ty+Wr09dZSYak8M4=	nguoingheokho	avatars/0a13a6be-e0bd-4952-bedf-a30053db2970.webp	{fashion,toys,cute,tech,beauty}		participant	1	2026-12-01 10:31:56.97356+07	2026-12-01 10:31:56.97356+07
593c8ce9-2ec5-4b90-a38c-9cd45def1c93	santa	santa	scrypt$16384$8$1$J3rXnGOLJdxFFbib/lcFNg==$Zj+MeNgtQfUqb7pFHqDWlkphe8pNpIgqJ7P+hfT64wA=	santa	avatars/737c8a02-532b-43bb-abfc-a446f8826689.webp	{snacks}		super_admin	1	2026-12-01 10:09:59.950794+07	2026-12-01 12:59:04.336+07
111d5658-27c1-41d6-a615-dec261fafb88	thanh	thanh	scrypt$16384$8$1$HqVN8/BFC2+jUB8udEmlJQ==$rJ6YASQYwwuCb4yOmd3k/3M9oLa2AJu4vByW8Kyf0hs=	thanh	avatars/afe2168e-d6ac-4620-9e84-f5305d1486bb.webp	{other}		participant	1	2026-12-01 13:25:56.399282+07	2026-12-01 13:25:56.399282+07
6be890d9-4551-42c7-8037-8578a01b2fc6	tuan	tuan	scrypt$16384$8$1$U/jYtS8gl8YnQMW8OSM31g==$MBr0wMjBcuJKQUX6KntEc/LSSwAYAOJhHL5Vd1q1K6M=	tuan	\N	{}		participant	1	2026-12-01 17:05:34.23657+07	2026-12-01 17:40:18.017+07
c5252437-1a7d-4412-9701-8995695e5eb1	No name	no name	scrypt$16384$8$1$JojFW0lyY4MVnLTpUbKU0Q==$AbGbZTP646TC/ft8sP6KTVrJCnu4AShcufb+BHaFF18=	No name	\N	{}		participant	0	2026-12-01 17:44:50.68084+07	2026-12-01 17:44:50.68084+07
3ec03ab2-75cd-4d4a-89e8-3ebfa60c3cf7	abcd	abcd	scrypt$16384$8$1$prsxBBF3Psx4t3wPHjDtJw==$nAm8196BT0pEQBF3nKxbJe+H49jRtIjm+QEGI5I2fwU=	abcd	\N	{}		participant	0	2026-12-01 17:05:03.940545+07	2026-12-01 17:05:03.940545+07
5856b280-babf-4df3-a8cb-a3d846c96744	quangduy	quangduy	scrypt$16384$8$1$5//R8z9z1sFOFbkMgcKQVA==$tLSgPsNUCRdz+BWYN/sQrqgF8JhFS2ZLspdDh9zk6Ek=	quangduy	\N	{}		participant	1	2026-12-01 17:07:31.641351+07	2026-12-01 17:07:31.641351+07
6a32266d-7329-435f-b065-e99b5ae1f34e	Tan	tan	scrypt$16384$8$1$Tz3VM9fx5r4mV7UFATEegQ==$Xyy1OsAivd3b14u7UR+GUtChxteP0UdL3zTlt6k26Vw=	Tan	\N	{}		participant	1	2026-12-01 17:05:46.279254+07	2026-12-01 17:05:46.279254+07
736c0cb2-373b-4444-8c97-1c48424549a6	abcabc	abcabc	scrypt$16384$8$1$fpOFbwABT3JCCQ7jRs6H2A==$3gCw0cJX7rJPcx4QZaWRlnBYLdsYuvQW540GINdZdgk=	abcabc	\N	{}		participant	0	2026-12-02 16:32:00.462646+07	2026-12-02 16:32:00.462646+07
c64fb878-7358-4cf1-bf33-76dd19201d6f	Cam	cam	scrypt$16384$8$1$3aqr6uMhaQUXPz0V7gOO6Q==$eoqTDs4VspvTR2GmWU1Vcp4WM4lVC8bK5DyyivfkMnk=	Cam	avatars/70b41833-9ef5-4c5b-943e-708340ef3306.webp	{snacks,desk,plants,decor,candles}		participant	1	2026-12-01 12:47:08.514413+07	2026-12-02 18:10:52.945+07
97a93384-0c68-44d6-ad20-b81237cd5dc4	ngh	ngh	scrypt$16384$8$1$8/OsEplBbvn4FUDkg96nkg==$njTxM1rDdyWfEGllDG1KSzN6uMQScAU94iZ0UdoYhcw=	ngh	\N	{}	Osad - iphone 18 pro max	participant	1	2026-12-01 17:15:54.633788+07	2026-12-03 09:40:59.665+07
e647e6e5-3c83-4f98-8916-6ec99fc6647f	abcde	abcde	scrypt$16384$8$1$CGOqzcjPS9k8T/sFHsTpVA==$MLWSywqZ93wNlaIocrW3EifJSgn6d4Hcd9/G2XM3/N0=	abcde	\N	{}		participant	0	2026-12-03 10:22:20.021649+07	2026-12-03 10:22:20.021649+07
\.


--
-- Name: __drizzle_migrations_id_seq; Type: SEQUENCE SET; Schema: drizzle; Owner: -
--

SELECT pg_catalog.setval('drizzle.__drizzle_migrations_id_seq', 2, true);


--
-- Name: gift_codes_seq_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.gift_codes_seq_seq', 2, true);


--
-- Name: __drizzle_migrations __drizzle_migrations_pkey; Type: CONSTRAINT; Schema: drizzle; Owner: -
--

ALTER TABLE ONLY drizzle.__drizzle_migrations
    ADD CONSTRAINT __drizzle_migrations_pkey PRIMARY KEY (id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: daily_opens daily_opens_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.daily_opens
    ADD CONSTRAINT daily_opens_pkey PRIMARY KEY (id);


--
-- Name: gift_codes gift_codes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gift_codes
    ADD CONSTRAINT gift_codes_pkey PRIMARY KEY (id);


--
-- Name: gifts gifts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gifts
    ADD CONSTRAINT gifts_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- Name: settings settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.settings
    ADD CONSTRAINT settings_pkey PRIMARY KEY (key);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_lower_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_lower_unique UNIQUE (username_lower);


--
-- Name: daily_opens_gift_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX daily_opens_gift_idx ON public.daily_opens USING btree (gift_id);


--
-- Name: daily_opens_user_day_uq; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX daily_opens_user_day_uq ON public.daily_opens USING btree (user_id, day);


--
-- Name: gift_codes_gift_code_uq; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX gift_codes_gift_code_uq ON public.gift_codes USING btree (gift_id, code);


--
-- Name: gift_codes_gift_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX gift_codes_gift_idx ON public.gift_codes USING btree (gift_id);


--
-- Name: sessions_user_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sessions_user_idx ON public.sessions USING btree (user_id);


--
-- Name: daily_opens daily_opens_gift_id_gifts_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.daily_opens
    ADD CONSTRAINT daily_opens_gift_id_gifts_id_fk FOREIGN KEY (gift_id) REFERENCES public.gifts(id) ON DELETE SET NULL;


--
-- Name: daily_opens daily_opens_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.daily_opens
    ADD CONSTRAINT daily_opens_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: gift_codes gift_codes_assigned_to_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gift_codes
    ADD CONSTRAINT gift_codes_assigned_to_users_id_fk FOREIGN KEY (assigned_to) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: gift_codes gift_codes_gift_id_gifts_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gift_codes
    ADD CONSTRAINT gift_codes_gift_id_gifts_id_fk FOREIGN KEY (gift_id) REFERENCES public.gifts(id) ON DELETE CASCADE;


--
-- Name: gifts gifts_created_by_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gifts
    ADD CONSTRAINT gifts_created_by_users_id_fk FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: sessions sessions_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict kEf1cz66aRtdmnTSfLo7WnmQozyYvOMwSBMjtxm1XbelZ7tXvlnd9e7oKrzhqpA

