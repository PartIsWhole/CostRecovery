--
-- PostgreSQL database dump
--

\restrict EY2YISvhXh3FHTAmO58nMN4S4M9ZrqTI6x3UocbZyVDui4eoau8HYgXnegE8JDd

-- Dumped from database version 14.22 (Ubuntu 14.22-0ubuntu0.22.04.1)
-- Dumped by pg_dump version 14.22 (Ubuntu 14.22-0ubuntu0.22.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: audit_trigger_func(); Type: FUNCTION; Schema: public; Owner: app1_dev
--

CREATE FUNCTION public.audit_trigger_func() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    INSERT INTO audit_logs (table_name, row_id, action_type, old_data, new_data, changed_by)
    VALUES (TG_TABLE_NAME, OLD.id, TG_OP, to_jsonb(OLD), to_jsonb(NEW), current_user);
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.audit_trigger_func() OWNER TO app1_dev;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: app1_dev
--

CREATE TABLE public.audit_logs (
    id integer NOT NULL,
    table_name character varying(50) NOT NULL,
    row_id integer NOT NULL,
    action_type character varying(20) NOT NULL,
    old_data jsonb,
    new_data jsonb,
    changed_by character varying(100),
    changed_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.audit_logs OWNER TO app1_dev;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: app1_dev
--

CREATE SEQUENCE public.audit_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.audit_logs_id_seq OWNER TO app1_dev;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: app1_dev
--

ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;


--
-- Name: clients; Type: TABLE; Schema: public; Owner: app1_dev
--

CREATE TABLE public.clients (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    account_code character varying(50) NOT NULL,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.clients OWNER TO app1_dev;

--
-- Name: clients_id_seq; Type: SEQUENCE; Schema: public; Owner: app1_dev
--

CREATE SEQUENCE public.clients_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.clients_id_seq OWNER TO app1_dev;

--
-- Name: clients_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: app1_dev
--

ALTER SEQUENCE public.clients_id_seq OWNED BY public.clients.id;


--
-- Name: service_composition; Type: TABLE; Schema: public; Owner: app1_dev
--

CREATE TABLE public.service_composition (
    id integer NOT NULL,
    parent_service_id integer NOT NULL,
    child_service_id integer NOT NULL,
    quantity_included integer DEFAULT 1 NOT NULL,
    CONSTRAINT no_self_reference CHECK ((parent_service_id <> child_service_id))
);


ALTER TABLE public.service_composition OWNER TO app1_dev;

--
-- Name: service_composition_id_seq; Type: SEQUENCE; Schema: public; Owner: app1_dev
--

CREATE SEQUENCE public.service_composition_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.service_composition_id_seq OWNER TO app1_dev;

--
-- Name: service_composition_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: app1_dev
--

ALTER SEQUENCE public.service_composition_id_seq OWNED BY public.service_composition.id;


--
-- Name: service_delivery_items; Type: TABLE; Schema: public; Owner: app1_dev
--

CREATE TABLE public.service_delivery_items (
    id integer NOT NULL,
    order_id integer NOT NULL,
    order_created_at timestamp without time zone NOT NULL,
    service_id integer NOT NULL,
    price_version_id integer NOT NULL,
    quantity integer NOT NULL,
    applied_unit_cost numeric(15,2) NOT NULL,
    line_total numeric(15,2) GENERATED ALWAYS AS (((quantity)::numeric * applied_unit_cost)) STORED
)
PARTITION BY RANGE (order_created_at);


ALTER TABLE public.service_delivery_items OWNER TO app1_dev;

--
-- Name: service_delivery_items_id_seq; Type: SEQUENCE; Schema: public; Owner: app1_dev
--

CREATE SEQUENCE public.service_delivery_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.service_delivery_items_id_seq OWNER TO app1_dev;

--
-- Name: service_delivery_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: app1_dev
--

ALTER SEQUENCE public.service_delivery_items_id_seq OWNED BY public.service_delivery_items.id;


--
-- Name: service_delivery_items_y2026; Type: TABLE; Schema: public; Owner: app1_dev
--

CREATE TABLE public.service_delivery_items_y2026 (
    id integer DEFAULT nextval('public.service_delivery_items_id_seq'::regclass) NOT NULL,
    order_id integer NOT NULL,
    order_created_at timestamp without time zone NOT NULL,
    service_id integer NOT NULL,
    price_version_id integer NOT NULL,
    quantity integer NOT NULL,
    applied_unit_cost numeric(15,2) NOT NULL,
    line_total numeric(15,2) GENERATED ALWAYS AS (((quantity)::numeric * applied_unit_cost)) STORED
);


ALTER TABLE public.service_delivery_items_y2026 OWNER TO app1_dev;

--
-- Name: service_delivery_orders; Type: TABLE; Schema: public; Owner: app1_dev
--

CREATE TABLE public.service_delivery_orders (
    id integer NOT NULL,
    client_id integer NOT NULL,
    reference_no character varying(100) NOT NULL,
    status character varying(20) DEFAULT 'DRAFT'::character varying,
    created_by character varying(100) NOT NULL,
    created_at timestamp without time zone NOT NULL
)
PARTITION BY RANGE (created_at);


ALTER TABLE public.service_delivery_orders OWNER TO app1_dev;

--
-- Name: service_delivery_orders_id_seq; Type: SEQUENCE; Schema: public; Owner: app1_dev
--

CREATE SEQUENCE public.service_delivery_orders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.service_delivery_orders_id_seq OWNER TO app1_dev;

--
-- Name: service_delivery_orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: app1_dev
--

ALTER SEQUENCE public.service_delivery_orders_id_seq OWNED BY public.service_delivery_orders.id;


--
-- Name: service_delivery_orders_y2026; Type: TABLE; Schema: public; Owner: app1_dev
--

CREATE TABLE public.service_delivery_orders_y2026 (
    id integer DEFAULT nextval('public.service_delivery_orders_id_seq'::regclass) NOT NULL,
    client_id integer NOT NULL,
    reference_no character varying(100) NOT NULL,
    status character varying(20) DEFAULT 'DRAFT'::character varying,
    created_by character varying(100) NOT NULL,
    created_at timestamp without time zone NOT NULL
);


ALTER TABLE public.service_delivery_orders_y2026 OWNER TO app1_dev;

--
-- Name: service_price_history; Type: TABLE; Schema: public; Owner: app1_dev
--

CREATE TABLE public.service_price_history (
    id integer NOT NULL,
    service_id integer NOT NULL,
    unit_cost numeric(15,2) NOT NULL,
    currency_code character(3) DEFAULT 'USD'::bpchar,
    valid_from timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    valid_to timestamp without time zone,
    is_current boolean DEFAULT true,
    CONSTRAINT service_price_history_unit_cost_check CHECK ((unit_cost >= (0)::numeric))
);


ALTER TABLE public.service_price_history OWNER TO app1_dev;

--
-- Name: service_price_history_id_seq; Type: SEQUENCE; Schema: public; Owner: app1_dev
--

CREATE SEQUENCE public.service_price_history_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.service_price_history_id_seq OWNER TO app1_dev;

--
-- Name: service_price_history_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: app1_dev
--

ALTER SEQUENCE public.service_price_history_id_seq OWNED BY public.service_price_history.id;


--
-- Name: services; Type: TABLE; Schema: public; Owner: app1_dev
--

CREATE TABLE public.services (
    id integer NOT NULL,
    service_code character varying(50) NOT NULL,
    service_name character varying(255) NOT NULL,
    is_bundle boolean DEFAULT false,
    is_active boolean DEFAULT true
);


ALTER TABLE public.services OWNER TO app1_dev;

--
-- Name: services_id_seq; Type: SEQUENCE; Schema: public; Owner: app1_dev
--

CREATE SEQUENCE public.services_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.services_id_seq OWNER TO app1_dev;

--
-- Name: services_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: app1_dev
--

ALTER SEQUENCE public.services_id_seq OWNED BY public.services.id;


--
-- Name: vw_bundle_cost_analysis; Type: VIEW; Schema: public; Owner: app1_dev
--

CREATE VIEW public.vw_bundle_cost_analysis AS
 WITH RECURSIVE bundle_explosion AS (
         SELECT s.id AS parent_id,
            sc.child_service_id,
            sc.quantity_included,
            sph.unit_cost
           FROM ((public.services s
             JOIN public.service_composition sc ON ((s.id = sc.parent_service_id)))
             JOIN public.service_price_history sph ON ((sc.child_service_id = sph.service_id)))
          WHERE (sph.is_current = true)
        )
 SELECT bundle_explosion.parent_id,
    sum(((bundle_explosion.quantity_included)::numeric * bundle_explosion.unit_cost)) AS computed_total_cost
   FROM bundle_explosion
  GROUP BY bundle_explosion.parent_id;


ALTER TABLE public.vw_bundle_cost_analysis OWNER TO app1_dev;

--
-- Name: service_delivery_items_y2026; Type: TABLE ATTACH; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.service_delivery_items ATTACH PARTITION public.service_delivery_items_y2026 FOR VALUES FROM ('2026-01-01 00:00:00') TO ('2027-01-01 00:00:00');


--
-- Name: service_delivery_orders_y2026; Type: TABLE ATTACH; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.service_delivery_orders ATTACH PARTITION public.service_delivery_orders_y2026 FOR VALUES FROM ('2026-01-01 00:00:00') TO ('2027-01-01 00:00:00');


--
-- Name: audit_logs id; Type: DEFAULT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.audit_logs ALTER COLUMN id SET DEFAULT nextval('public.audit_logs_id_seq'::regclass);


--
-- Name: clients id; Type: DEFAULT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.clients ALTER COLUMN id SET DEFAULT nextval('public.clients_id_seq'::regclass);


--
-- Name: service_composition id; Type: DEFAULT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.service_composition ALTER COLUMN id SET DEFAULT nextval('public.service_composition_id_seq'::regclass);


--
-- Name: service_delivery_items id; Type: DEFAULT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.service_delivery_items ALTER COLUMN id SET DEFAULT nextval('public.service_delivery_items_id_seq'::regclass);


--
-- Name: service_delivery_orders id; Type: DEFAULT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.service_delivery_orders ALTER COLUMN id SET DEFAULT nextval('public.service_delivery_orders_id_seq'::regclass);


--
-- Name: service_price_history id; Type: DEFAULT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.service_price_history ALTER COLUMN id SET DEFAULT nextval('public.service_price_history_id_seq'::regclass);


--
-- Name: services id; Type: DEFAULT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.services ALTER COLUMN id SET DEFAULT nextval('public.services_id_seq'::regclass);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: clients clients_account_code_key; Type: CONSTRAINT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.clients
    ADD CONSTRAINT clients_account_code_key UNIQUE (account_code);


--
-- Name: clients clients_pkey; Type: CONSTRAINT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.clients
    ADD CONSTRAINT clients_pkey PRIMARY KEY (id);


--
-- Name: service_composition service_composition_pkey; Type: CONSTRAINT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.service_composition
    ADD CONSTRAINT service_composition_pkey PRIMARY KEY (id);


--
-- Name: service_delivery_items service_delivery_items_pkey; Type: CONSTRAINT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.service_delivery_items
    ADD CONSTRAINT service_delivery_items_pkey PRIMARY KEY (id, order_created_at);


--
-- Name: service_delivery_items_y2026 service_delivery_items_y2026_pkey; Type: CONSTRAINT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.service_delivery_items_y2026
    ADD CONSTRAINT service_delivery_items_y2026_pkey PRIMARY KEY (id, order_created_at);


--
-- Name: service_delivery_orders service_delivery_orders_pkey; Type: CONSTRAINT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.service_delivery_orders
    ADD CONSTRAINT service_delivery_orders_pkey PRIMARY KEY (id, created_at);


--
-- Name: service_delivery_orders_y2026 service_delivery_orders_y2026_pkey; Type: CONSTRAINT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.service_delivery_orders_y2026
    ADD CONSTRAINT service_delivery_orders_y2026_pkey PRIMARY KEY (id, created_at);


--
-- Name: service_price_history service_price_history_pkey; Type: CONSTRAINT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.service_price_history
    ADD CONSTRAINT service_price_history_pkey PRIMARY KEY (id);


--
-- Name: services services_pkey; Type: CONSTRAINT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.services
    ADD CONSTRAINT services_pkey PRIMARY KEY (id);


--
-- Name: services services_service_code_key; Type: CONSTRAINT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.services
    ADD CONSTRAINT services_service_code_key UNIQUE (service_code);


--
-- Name: service_price_history unique_current_price; Type: CONSTRAINT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.service_price_history
    ADD CONSTRAINT unique_current_price UNIQUE (service_id, is_current);


--
-- Name: idx_audit_log_data; Type: INDEX; Schema: public; Owner: app1_dev
--

CREATE INDEX idx_audit_log_data ON public.audit_logs USING gin (new_data);


--
-- Name: idx_only_one_current_price; Type: INDEX; Schema: public; Owner: app1_dev
--

CREATE UNIQUE INDEX idx_only_one_current_price ON public.service_price_history USING btree (service_id) WHERE (is_current = true);


--
-- Name: idx_price_history_service; Type: INDEX; Schema: public; Owner: app1_dev
--

CREATE INDEX idx_price_history_service ON public.service_price_history USING btree (service_id);


--
-- Name: service_delivery_items_y2026_pkey; Type: INDEX ATTACH; Schema: public; Owner: app1_dev
--

ALTER INDEX public.service_delivery_items_pkey ATTACH PARTITION public.service_delivery_items_y2026_pkey;


--
-- Name: service_delivery_orders_y2026_pkey; Type: INDEX ATTACH; Schema: public; Owner: app1_dev
--

ALTER INDEX public.service_delivery_orders_pkey ATTACH PARTITION public.service_delivery_orders_y2026_pkey;


--
-- Name: service_composition service_composition_child_service_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.service_composition
    ADD CONSTRAINT service_composition_child_service_id_fkey FOREIGN KEY (child_service_id) REFERENCES public.services(id) ON DELETE CASCADE;


--
-- Name: service_composition service_composition_parent_service_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.service_composition
    ADD CONSTRAINT service_composition_parent_service_id_fkey FOREIGN KEY (parent_service_id) REFERENCES public.services(id) ON DELETE CASCADE;


--
-- Name: service_delivery_items service_delivery_items_order_id_order_created_at_fkey; Type: FK CONSTRAINT; Schema: public; Owner: app1_dev
--

ALTER TABLE public.service_delivery_items
    ADD CONSTRAINT service_delivery_items_order_id_order_created_at_fkey FOREIGN KEY (order_id, order_created_at) REFERENCES public.service_delivery_orders(id, created_at);


--
-- Name: service_price_history service_price_history_service_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: app1_dev
--

ALTER TABLE ONLY public.service_price_history
    ADD CONSTRAINT service_price_history_service_id_fkey FOREIGN KEY (service_id) REFERENCES public.services(id) ON DELETE RESTRICT;



