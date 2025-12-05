--
-- PostgreSQL database dump
--

\restrict Xmin9heK3MWhc8QFlRJQ3gm9nNkEh7EeQ4pFuRz5w4M8id2Z3Luex7OwWfubSjm

-- Dumped from database version 15.15
-- Dumped by pg_dump version 15.15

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
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- Name: activity_category; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.activity_category AS ENUM (
    'Hotel',
    'Sightseeing',
    'Transfer',
    'Flight',
    'Meal',
    'Others'
);


ALTER TYPE public.activity_category OWNER TO postgres;

--
-- Name: activity_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.activity_status AS ENUM (
    'Active',
    'Inactive'
);


ALTER TYPE public.activity_status OWNER TO postgres;

--
-- Name: day_of_week; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.day_of_week AS ENUM (
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
    'Sat',
    'Sun',
    'None'
);


ALTER TYPE public.day_of_week OWNER TO postgres;

--
-- Name: lead_priority; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.lead_priority AS ENUM (
    'low',
    'medium',
    'high',
    'urgent'
);


ALTER TYPE public.lead_priority OWNER TO postgres;

--
-- Name: lead_source_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.lead_source_type AS ENUM (
    'manual',
    'import',
    'website',
    'api'
);


ALTER TYPE public.lead_source_type OWNER TO postgres;

--
-- Name: lead_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.lead_status AS ENUM (
    'new',
    'contacted',
    'qualified',
    'converted',
    'lost',
    'follow_up',
    'not_interested'
);


ALTER TYPE public.lead_status OWNER TO postgres;

--
-- Name: quote_approval_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.quote_approval_status AS ENUM (
    'draft',
    'pending',
    'approved',
    'rejected',
    'revision_needed'
);


ALTER TYPE public.quote_approval_status OWNER TO postgres;

--
-- Name: quote_conversion_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.quote_conversion_status AS ENUM (
    'pending',
    'converted',
    'lost',
    'follow_up'
);


ALTER TYPE public.quote_conversion_status OWNER TO postgres;

--
-- Name: quote_delivery_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.quote_delivery_status AS ENUM (
    'draft',
    'sent',
    'viewed',
    'downloaded',
    'accepted',
    'rejected'
);


ALTER TYPE public.quote_delivery_status OWNER TO postgres;

--
-- Name: quote_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.quote_status AS ENUM (
    'draft',
    'finalized',
    'sent',
    'accepted',
    'rejected'
);


ALTER TYPE public.quote_status OWNER TO postgres;

--
-- Name: role_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.role_status AS ENUM (
    'active',
    'inactive'
);


ALTER TYPE public.role_status OWNER TO postgres;

--
-- Name: tag_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.tag_status AS ENUM (
    'active',
    'inactive'
);


ALTER TYPE public.tag_status OWNER TO postgres;

--
-- Name: user_employee_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.user_employee_status AS ENUM (
    'active',
    'inactive',
    'terminated',
    'on_notice'
);


ALTER TYPE public.user_employee_status OWNER TO postgres;

--
-- Name: user_employment_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.user_employment_type AS ENUM (
    'permanent',
    'contract',
    'intern',
    'consultant'
);


ALTER TYPE public.user_employment_type OWNER TO postgres;

--
-- Name: user_role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.user_role AS ENUM (
    'admin',
    'manager',
    'executive',
    'seller',
    'telecaller'
);


ALTER TYPE public.user_role OWNER TO postgres;

--
-- Name: vendor_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.vendor_status AS ENUM (
    'Active',
    'Inactive',
    'Blacklisted'
);


ALTER TYPE public.vendor_status OWNER TO postgres;

--
-- Name: vendor_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.vendor_type AS ENUM (
    'Hotel',
    'Sightseeing',
    'Transfer',
    'Photographer',
    'Visa',
    'Event',
    'Flight',
    'Insurance',
    'Meal',
    'Others'
);


ALTER TYPE public.vendor_type OWNER TO postgres;

--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.update_updated_at_column() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: activities; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.activities (
    id integer NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    destination_id integer,
    vendor_id integer,
    category public.activity_category NOT NULL,
    base_rate numeric(10,2) NOT NULL,
    currency character varying(10) DEFAULT 'INR'::character varying,
    markup_percentage numeric(5,2) DEFAULT 15.00,
    final_selling_rate numeric(10,2) GENERATED ALWAYS AS ((base_rate * ((1)::numeric + (markup_percentage / (100)::numeric)))) STORED,
    room_category character varying(100),
    extra_bed_adult_cost numeric(10,2) DEFAULT 0.00,
    extra_bed_child_cost numeric(10,2) DEFAULT 0.00,
    without_extra_bed_child_cost numeric(10,2) DEFAULT 0.00,
    transaction_fee numeric(10,2) DEFAULT 0.00,
    cancellation_policy text,
    cancellation_deadline_days integer DEFAULT 15,
    ai_image_prompt text,
    status public.activity_status DEFAULT 'Active'::public.activity_status,
    created_by bigint,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    tags text,
    highlights text,
    visible_to_sellers boolean DEFAULT true,
    visible_to_ai boolean DEFAULT true
);


ALTER TABLE public.activities OWNER TO postgres;

--
-- Name: TABLE activities; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.activities IS 'Legacy activities table';


--
-- Name: activities_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.activities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.activities_id_seq OWNER TO postgres;

--
-- Name: activities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.activities_id_seq OWNED BY public.activities.id;


--
-- Name: activity_categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.activity_categories (
    id integer NOT NULL,
    category_name character varying(255) NOT NULL,
    description text,
    status public.activity_status DEFAULT 'Active'::public.activity_status,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.activity_categories OWNER TO postgres;

--
-- Name: activity_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.activity_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.activity_categories_id_seq OWNER TO postgres;

--
-- Name: activity_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.activity_categories_id_seq OWNED BY public.activity_categories.id;


--
-- Name: activity_cities; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.activity_cities (
    id integer NOT NULL,
    city_name character varying(255) NOT NULL,
    destination_name character varying(255),
    status public.activity_status DEFAULT 'Active'::public.activity_status,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.activity_cities OWNER TO postgres;

--
-- Name: activity_cities_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.activity_cities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.activity_cities_id_seq OWNER TO postgres;

--
-- Name: activity_cities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.activity_cities_id_seq OWNED BY public.activity_cities.id;


--
-- Name: activity_custom_field_values; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.activity_custom_field_values (
    id integer NOT NULL,
    activity_id integer NOT NULL,
    field_id integer NOT NULL,
    field_value text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.activity_custom_field_values OWNER TO postgres;

--
-- Name: activity_custom_field_values_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.activity_custom_field_values_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.activity_custom_field_values_id_seq OWNER TO postgres;

--
-- Name: activity_custom_field_values_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.activity_custom_field_values_id_seq OWNED BY public.activity_custom_field_values.id;


--
-- Name: activity_custom_fields; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.activity_custom_fields (
    id integer NOT NULL,
    field_name character varying(100) NOT NULL,
    field_label character varying(100) NOT NULL,
    field_type character varying(20) NOT NULL,
    field_options text,
    is_required boolean DEFAULT false,
    display_order integer DEFAULT 0,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT activity_custom_fields_field_type_check CHECK (((field_type)::text = ANY ((ARRAY['text'::character varying, 'number'::character varying, 'date'::character varying, 'dropdown'::character varying, 'tags'::character varying])::text[])))
);


ALTER TABLE public.activity_custom_fields OWNER TO postgres;

--
-- Name: activity_custom_fields_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.activity_custom_fields_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.activity_custom_fields_id_seq OWNER TO postgres;

--
-- Name: activity_custom_fields_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.activity_custom_fields_id_seq OWNED BY public.activity_custom_fields.id;


--
-- Name: activity_destinations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.activity_destinations (
    id integer NOT NULL,
    destination_name character varying(255) NOT NULL,
    country character varying(255),
    status public.activity_status DEFAULT 'Active'::public.activity_status,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.activity_destinations OWNER TO postgres;

--
-- Name: activity_destinations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.activity_destinations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.activity_destinations_id_seq OWNER TO postgres;

--
-- Name: activity_destinations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.activity_destinations_id_seq OWNED BY public.activity_destinations.id;


--
-- Name: activity_tags; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.activity_tags (
    id integer NOT NULL,
    tag_name character varying(100) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    status public.tag_status DEFAULT 'active'::public.tag_status
);


ALTER TABLE public.activity_tags OWNER TO postgres;

--
-- Name: activity_tags_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.activity_tags_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.activity_tags_id_seq OWNER TO postgres;

--
-- Name: activity_tags_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.activity_tags_id_seq OWNED BY public.activity_tags.id;


--
-- Name: ai_chat_sessions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ai_chat_sessions (
    id integer NOT NULL,
    user_id bigint NOT NULL,
    lead_id bigint,
    session_data jsonb,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.ai_chat_sessions OWNER TO postgres;

--
-- Name: ai_chat_sessions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.ai_chat_sessions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.ai_chat_sessions_id_seq OWNER TO postgres;

--
-- Name: ai_chat_sessions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.ai_chat_sessions_id_seq OWNED BY public.ai_chat_sessions.id;


--
-- Name: attendance_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.attendance_logs (
    id integer NOT NULL,
    emp_id integer NOT NULL,
    date date NOT NULL,
    check_in time without time zone,
    check_out time without time zone,
    status character varying(20) DEFAULT 'present'::character varying,
    source character varying(50),
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT attendance_logs_status_check CHECK (((status)::text = ANY ((ARRAY['present'::character varying, 'late'::character varying, 'absent'::character varying])::text[])))
);


ALTER TABLE public.attendance_logs OWNER TO postgres;

--
-- Name: attendance_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.attendance_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.attendance_logs_id_seq OWNER TO postgres;

--
-- Name: attendance_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.attendance_logs_id_seq OWNED BY public.attendance_logs.id;


--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.audit_logs (
    id bigint NOT NULL,
    user_id bigint,
    action character varying(100) NOT NULL,
    table_name character varying(100),
    record_id bigint,
    old_values jsonb,
    new_values jsonb,
    description text,
    ip_address character varying(45),
    user_agent text,
    session_id character varying(100),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    scope character varying(50),
    actor_user_id bigint,
    actor_company_id integer,
    resource_type character varying(100),
    resource_id bigint,
    meta jsonb
);


ALTER TABLE public.audit_logs OWNER TO postgres;

--
-- Name: TABLE audit_logs; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.audit_logs IS 'System-wide audit trail for all actions';


--
-- Name: audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.audit_logs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.audit_logs_id_seq OWNER TO postgres;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;


--
-- Name: companies; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.companies (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    slug character varying(100),
    logo_url character varying(500),
    primary_contact_name character varying(255),
    primary_email character varying(255),
    phone character varying(20),
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    plan_id integer,
    entitlements_version integer DEFAULT 1 NOT NULL,
    tenant_admin_id integer
);


ALTER TABLE public.companies OWNER TO postgres;

--
-- Name: companies_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.companies_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.companies_id_seq OWNER TO postgres;

--
-- Name: companies_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.companies_id_seq OWNED BY public.companies.id;


--
-- Name: company_code_counters; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.company_code_counters (
    company_id integer NOT NULL,
    resource character varying(32) NOT NULL,
    next_val integer DEFAULT 1 NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.company_code_counters OWNER TO postgres;

--
-- Name: company_features; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.company_features (
    id integer NOT NULL,
    company_id integer NOT NULL,
    feature_key character varying(100) NOT NULL,
    enabled boolean DEFAULT true,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.company_features OWNER TO postgres;

--
-- Name: company_features_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.company_features_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.company_features_id_seq OWNER TO postgres;

--
-- Name: company_features_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.company_features_id_seq OWNED BY public.company_features.id;


--
-- Name: company_modules; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.company_modules (
    id integer NOT NULL,
    company_id integer NOT NULL,
    module_key character varying(50) NOT NULL,
    enabled boolean DEFAULT true,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.company_modules OWNER TO postgres;

--
-- Name: company_modules_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.company_modules_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.company_modules_id_seq OWNER TO postgres;

--
-- Name: company_modules_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.company_modules_id_seq OWNED BY public.company_modules.id;


--
-- Name: company_roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.company_roles (
    id integer NOT NULL,
    company_id integer NOT NULL,
    department_id integer,
    template_id integer,
    hr_role_id integer,
    name character varying(100) NOT NULL,
    description text,
    is_locked boolean DEFAULT false,
    permissions_version integer DEFAULT 1,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.company_roles OWNER TO postgres;

--
-- Name: company_roles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.company_roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.company_roles_id_seq OWNER TO postgres;

--
-- Name: company_roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.company_roles_id_seq OWNED BY public.company_roles.id;


--
-- Name: company_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.company_settings (
    id integer NOT NULL,
    company_name character varying(255),
    company_logo character varying(500),
    address text,
    city character varying(100),
    state character varying(100),
    country character varying(100),
    postal_code character varying(20),
    phone character varying(20),
    email character varying(255),
    website character varying(255),
    tax_id character varying(100),
    currency character varying(10) DEFAULT 'INR'::character varying,
    timezone character varying(50) DEFAULT 'Asia/Kolkata'::character varying,
    date_format character varying(20) DEFAULT 'DD-MM-YYYY'::character varying,
    time_format character varying(20) DEFAULT '24h'::character varying,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.company_settings OWNER TO postgres;

--
-- Name: company_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.company_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.company_settings_id_seq OWNER TO postgres;

--
-- Name: company_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.company_settings_id_seq OWNED BY public.company_settings.id;


--
-- Name: departments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.departments (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    manager_id bigint,
    parent_department_id integer,
    status character varying(20) DEFAULT 'active'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    company_id integer DEFAULT 1,
    code character varying(50),
    hod_id integer,
    is_active boolean DEFAULT true
);


ALTER TABLE public.departments OWNER TO postgres;

--
-- Name: TABLE departments; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.departments IS 'Department structure with hierarchy';


--
-- Name: departments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.departments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.departments_id_seq OWNER TO postgres;

--
-- Name: departments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.departments_id_seq OWNED BY public.departments.id;


--
-- Name: emp_code_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.emp_code_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.emp_code_seq OWNER TO postgres;

--
-- Name: employee_addresses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employee_addresses (
    id integer NOT NULL,
    employee_id integer NOT NULL,
    type character varying(20) NOT NULL,
    address_line1 character varying(255),
    address_line2 character varying(255),
    city character varying(100),
    state character varying(100),
    zip character varying(20),
    country character varying(100) DEFAULT 'India'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    company_id integer,
    CONSTRAINT employee_addresses_type_check CHECK (((type)::text = ANY ((ARRAY['present'::character varying, 'permanent'::character varying])::text[])))
);


ALTER TABLE public.employee_addresses OWNER TO postgres;

--
-- Name: employee_addresses_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employee_addresses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.employee_addresses_id_seq OWNER TO postgres;

--
-- Name: employee_addresses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employee_addresses_id_seq OWNED BY public.employee_addresses.id;


--
-- Name: employee_bank_accounts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employee_bank_accounts (
    id integer NOT NULL,
    employee_id integer NOT NULL,
    bank_name character varying(150),
    branch_name character varying(150),
    ifsc_code character varying(20),
    account_no character varying(100),
    is_primary boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    company_id integer
);


ALTER TABLE public.employee_bank_accounts OWNER TO postgres;

--
-- Name: employee_bank_accounts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employee_bank_accounts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.employee_bank_accounts_id_seq OWNER TO postgres;

--
-- Name: employee_bank_accounts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employee_bank_accounts_id_seq OWNED BY public.employee_bank_accounts.id;


--
-- Name: employee_code_sequences; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employee_code_sequences (
    company_id integer NOT NULL,
    last_number integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.employee_code_sequences OWNER TO postgres;

--
-- Name: employee_documents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employee_documents (
    id integer NOT NULL,
    employee_id integer NOT NULL,
    doc_type character varying(50) NOT NULL,
    s3_key character varying(500) NOT NULL,
    original_filename character varying(255),
    content_type character varying(100),
    size_bytes bigint,
    etag character varying(100),
    status character varying(20) DEFAULT 'active'::character varying,
    uploaded_by integer,
    uploaded_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    company_id integer,
    CONSTRAINT employee_documents_doc_type_check CHECK (((doc_type)::text = ANY ((ARRAY['photo'::character varying, 'aadhaar'::character varying, 'pan'::character varying, 'voter_card'::character varying, 'passport'::character varying, 'signature'::character varying, 'contract'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT employee_documents_status_check CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'superseded'::character varying, 'deleted'::character varying])::text[])))
);


ALTER TABLE public.employee_documents OWNER TO postgres;

--
-- Name: employee_documents_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employee_documents_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.employee_documents_id_seq OWNER TO postgres;

--
-- Name: employee_documents_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employee_documents_id_seq OWNED BY public.employee_documents.id;


--
-- Name: employee_master; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employee_master (
    id integer NOT NULL,
    emp_code character varying(20) NOT NULL,
    name character varying(150) NOT NULL,
    email character varying(255) NOT NULL,
    department character varying(100),
    designation character varying(100),
    hire_date date NOT NULL,
    salary numeric(12,2) NOT NULL,
    status character varying(20) DEFAULT 'permanent'::character varying,
    user_id integer,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    first_name character varying(100),
    middle_name character varying(100),
    last_name character varying(100),
    phone character varying(20),
    office_email character varying(255),
    office_phone character varying(20),
    exit_date date,
    aadhaar_no character varying(20),
    pan_no character varying(20),
    voter_id character varying(50),
    qualification character varying(255),
    health_insurance_policy character varying(100),
    department_id integer,
    role_id integer,
    company_id integer,
    CONSTRAINT employee_master_status_check CHECK (((status)::text = ANY ((ARRAY['permanent'::character varying, 'contract'::character varying, 'probation'::character varying, 'inactive'::character varying])::text[])))
);


ALTER TABLE public.employee_master OWNER TO postgres;

--
-- Name: employee_master_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employee_master_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.employee_master_id_seq OWNER TO postgres;

--
-- Name: employee_master_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employee_master_id_seq OWNED BY public.employee_master.id;


--
-- Name: employee_positions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employee_positions (
    id integer NOT NULL,
    employee_id integer NOT NULL,
    department_id integer,
    role_id integer,
    start_date date NOT NULL,
    end_date date,
    change_reason character varying(255),
    changed_by integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    company_id integer
);


ALTER TABLE public.employee_positions OWNER TO postgres;

--
-- Name: employee_positions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employee_positions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.employee_positions_id_seq OWNER TO postgres;

--
-- Name: employee_positions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employee_positions_id_seq OWNED BY public.employee_positions.id;


--
-- Name: enhanced_activities; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.enhanced_activities (
    id integer NOT NULL,
    vendor_name character varying(255) NOT NULL,
    destination character varying(255) NOT NULL,
    city_name character varying(255),
    category character varying(100),
    hotel_category character varying(150),
    activity_name character varying(255) NOT NULL,
    activity_description text,
    activity_close_day public.day_of_week DEFAULT 'None'::public.day_of_week,
    activity_location character varying(255),
    room_category character varying(100),
    currency character varying(10) DEFAULT 'INR'::character varying,
    base_rate numeric(10,2) NOT NULL,
    markup_percentage numeric(5,2) DEFAULT 15.00,
    final_rate numeric(10,2) GENERATED ALWAYS AS ((base_rate * ((1)::numeric + (markup_percentage / (100)::numeric)))) STORED,
    extra_bed_adult numeric(10,2) DEFAULT 0.00,
    extra_bed_child numeric(10,2) DEFAULT 0.00,
    without_extra_bed_child numeric(10,2) DEFAULT 0.00,
    transaction_fee numeric(10,2) DEFAULT 0.00,
    cancellation_policy text,
    cancellation_days integer DEFAULT 15,
    rate_valid_from date,
    rate_valid_till date,
    activity_tags text,
    activity_photo character varying(255),
    rating numeric(3,2) DEFAULT 0.00,
    status public.activity_status DEFAULT 'Active'::public.activity_status,
    created_by bigint,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.enhanced_activities OWNER TO postgres;

--
-- Name: TABLE enhanced_activities; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.enhanced_activities IS 'Enhanced activities with additional fields and features';


--
-- Name: enhanced_activities_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.enhanced_activities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.enhanced_activities_id_seq OWNER TO postgres;

--
-- Name: enhanced_activities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.enhanced_activities_id_seq OWNED BY public.enhanced_activities.id;


--
-- Name: features; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.features (
    key character varying(100) NOT NULL,
    module_key character varying(50) NOT NULL,
    name character varying(150) NOT NULL,
    description text,
    feature_type character varying(20) DEFAULT 'feature'::character varying,
    display_order integer DEFAULT 0
);


ALTER TABLE public.features OWNER TO postgres;

--
-- Name: hr_audit_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.hr_audit_logs (
    id integer NOT NULL,
    actor_user_id integer,
    action character varying(100) NOT NULL,
    target_employee_id integer,
    before jsonb,
    after jsonb,
    metadata jsonb,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    company_id integer
);


ALTER TABLE public.hr_audit_logs OWNER TO postgres;

--
-- Name: hr_audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.hr_audit_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.hr_audit_logs_id_seq OWNER TO postgres;

--
-- Name: hr_audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.hr_audit_logs_id_seq OWNED BY public.hr_audit_logs.id;


--
-- Name: hr_roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.hr_roles (
    id integer NOT NULL,
    code character varying(50) NOT NULL,
    name character varying(150) NOT NULL,
    level integer DEFAULT 1,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    company_id integer,
    department_id integer
);


ALTER TABLE public.hr_roles OWNER TO postgres;

--
-- Name: hr_roles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.hr_roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.hr_roles_id_seq OWNER TO postgres;

--
-- Name: hr_roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.hr_roles_id_seq OWNED BY public.hr_roles.id;


--
-- Name: lead_activity_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lead_activity_logs (
    id bigint NOT NULL,
    lead_id bigint NOT NULL,
    user_id bigint,
    action_type character varying(50) NOT NULL,
    field_name character varying(100),
    old_value text,
    new_value text,
    description text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.lead_activity_logs OWNER TO postgres;

--
-- Name: lead_activity_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.lead_activity_logs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.lead_activity_logs_id_seq OWNER TO postgres;

--
-- Name: lead_activity_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.lead_activity_logs_id_seq OWNED BY public.lead_activity_logs.id;


--
-- Name: lead_assignment_rules; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lead_assignment_rules (
    id integer NOT NULL,
    rule_name character varying(100) NOT NULL,
    conditions jsonb,
    assigned_to bigint,
    priority integer DEFAULT 0,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.lead_assignment_rules OWNER TO postgres;

--
-- Name: lead_assignment_rules_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.lead_assignment_rules_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.lead_assignment_rules_id_seq OWNER TO postgres;

--
-- Name: lead_assignment_rules_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.lead_assignment_rules_id_seq OWNED BY public.lead_assignment_rules.id;


--
-- Name: lead_sources; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lead_sources (
    id integer NOT NULL,
    source_name character varying(100) NOT NULL,
    description text,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.lead_sources OWNER TO postgres;

--
-- Name: lead_sources_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.lead_sources_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.lead_sources_id_seq OWNER TO postgres;

--
-- Name: lead_sources_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.lead_sources_id_seq OWNED BY public.lead_sources.id;


--
-- Name: leads; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.leads (
    id bigint NOT NULL,
    name character varying(255) NOT NULL,
    email character varying(255),
    source_id integer,
    mobile character varying(20),
    destination character varying(500),
    travel_date date,
    source character varying(100) DEFAULT 'Manual'::character varying,
    status public.lead_status DEFAULT 'new'::public.lead_status,
    assigned_to bigint,
    lead_score integer DEFAULT 0,
    utm_source character varying(100),
    utm_medium character varying(100),
    utm_campaign character varying(100),
    utm_term character varying(100),
    utm_content character varying(100),
    referral_code character varying(50),
    ai_summary text,
    last_activity_at timestamp without time zone,
    conversion_probability numeric(5,2) DEFAULT 0.00,
    estimated_value numeric(10,2) DEFAULT 0.00,
    follow_up_date date,
    priority public.lead_priority DEFAULT 'medium'::public.lead_priority,
    notes text,
    remarks text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_by bigint,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by bigint,
    source_type public.lead_source_type DEFAULT 'manual'::public.lead_source_type
);


ALTER TABLE public.leads OWNER TO postgres;

--
-- Name: TABLE leads; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.leads IS 'Lead records with tracking and assignment';


--
-- Name: leads_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.leads_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.leads_id_seq OWNER TO postgres;

--
-- Name: leads_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.leads_id_seq OWNED BY public.leads.id;


--
-- Name: leave_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.leave_requests (
    id integer NOT NULL,
    emp_id integer NOT NULL,
    leave_type character varying(20) NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    days integer NOT NULL,
    reason text NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying,
    approved_by integer,
    approved_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT leave_requests_leave_type_check CHECK (((leave_type)::text = ANY ((ARRAY['casual'::character varying, 'sick'::character varying, 'privilege'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT leave_requests_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'rejected'::character varying, 'cancelled'::character varying])::text[])))
);


ALTER TABLE public.leave_requests OWNER TO postgres;

--
-- Name: leave_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.leave_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.leave_requests_id_seq OWNER TO postgres;

--
-- Name: leave_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.leave_requests_id_seq OWNED BY public.leave_requests.id;


--
-- Name: migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.migrations (
    id integer NOT NULL,
    "timestamp" bigint NOT NULL,
    name character varying NOT NULL
);


ALTER TABLE public.migrations OWNER TO postgres;

--
-- Name: migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.migrations_id_seq OWNER TO postgres;

--
-- Name: migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.migrations_id_seq OWNED BY public.migrations.id;


--
-- Name: modules; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.modules (
    key character varying(50) NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    display_order integer DEFAULT 0,
    category character varying(20) DEFAULT 'crm'::character varying NOT NULL,
    CONSTRAINT modules_category_check CHECK (((category)::text = ANY ((ARRAY['crm'::character varying, 'enhanced'::character varying, 'ai'::character varying])::text[])))
);


ALTER TABLE public.modules OWNER TO postgres;

--
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id bigint NOT NULL,
    user_id bigint NOT NULL,
    title character varying(255) NOT NULL,
    message text NOT NULL,
    type character varying(50),
    is_read boolean DEFAULT false,
    read_at timestamp without time zone,
    action_url character varying(500),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.notifications_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.notifications_id_seq OWNER TO postgres;

--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: quote_activity_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.quote_activity_logs (
    id bigint NOT NULL,
    quote_id bigint NOT NULL,
    user_id bigint,
    action_type character varying(50) NOT NULL,
    description text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.quote_activity_logs OWNER TO postgres;

--
-- Name: quote_activity_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.quote_activity_logs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.quote_activity_logs_id_seq OWNER TO postgres;

--
-- Name: quote_activity_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.quote_activity_logs_id_seq OWNED BY public.quote_activity_logs.id;


--
-- Name: quote_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.quote_items (
    id bigint NOT NULL,
    quote_id bigint NOT NULL,
    activity_id integer,
    item_type character varying(50),
    item_name character varying(255) NOT NULL,
    description text,
    quantity integer DEFAULT 1,
    unit_price numeric(10,2) NOT NULL,
    total_price numeric(10,2) NOT NULL,
    day_number integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.quote_items OWNER TO postgres;

--
-- Name: quote_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.quote_items_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.quote_items_id_seq OWNER TO postgres;

--
-- Name: quote_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.quote_items_id_seq OWNED BY public.quote_items.id;


--
-- Name: quotes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.quotes (
    id bigint NOT NULL,
    lead_id bigint,
    assigned_to bigint,
    quote_number character varying(50),
    ai_generated boolean DEFAULT false,
    ai_session_id integer,
    approval_status public.quote_approval_status DEFAULT 'draft'::public.quote_approval_status,
    approved_by bigint,
    approved_at timestamp without time zone,
    delivery_status public.quote_delivery_status DEFAULT 'draft'::public.quote_delivery_status,
    sent_at timestamp without time zone,
    viewed_at timestamp without time zone,
    conversion_status public.quote_conversion_status DEFAULT 'pending'::public.quote_conversion_status,
    converted_at timestamp without time zone,
    quote_data jsonb,
    valid_until date,
    discount_applied numeric(10,2) DEFAULT 0.00,
    promo_code_id integer,
    destination character varying(255),
    duration integer,
    amount numeric(10,2),
    status public.quote_status DEFAULT 'draft'::public.quote_status,
    quote_status public.quote_status DEFAULT 'draft'::public.quote_status,
    ai_prompt text,
    ai_response text,
    highlights text,
    terms_conditions text,
    cancellation_policy text,
    day_wise_plan jsonb,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.quotes OWNER TO postgres;

--
-- Name: TABLE quotes; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.quotes IS 'Quote records with approval workflow';


--
-- Name: quotes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.quotes_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.quotes_id_seq OWNER TO postgres;

--
-- Name: quotes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.quotes_id_seq OWNED BY public.quotes.id;


--
-- Name: role_feature_permissions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.role_feature_permissions (
    id integer NOT NULL,
    company_role_id integer NOT NULL,
    feature_key character varying(100) NOT NULL,
    allow boolean DEFAULT true NOT NULL
);


ALTER TABLE public.role_feature_permissions OWNER TO postgres;

--
-- Name: role_feature_permissions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.role_feature_permissions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.role_feature_permissions_id_seq OWNER TO postgres;

--
-- Name: role_feature_permissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.role_feature_permissions_id_seq OWNED BY public.role_feature_permissions.id;


--
-- Name: role_permission_audit_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.role_permission_audit_logs (
    id integer NOT NULL,
    role character varying(50) NOT NULL,
    "changedBy" character varying(255) NOT NULL,
    "changedByName" character varying(255) NOT NULL,
    action character varying(50) NOT NULL,
    "previousPermissions" jsonb,
    "newPermissions" jsonb NOT NULL,
    "changedModules" jsonb,
    summary text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.role_permission_audit_logs OWNER TO postgres;

--
-- Name: role_permission_audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.role_permission_audit_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.role_permission_audit_logs_id_seq OWNER TO postgres;

--
-- Name: role_permission_audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.role_permission_audit_logs_id_seq OWNED BY public.role_permission_audit_logs.id;


--
-- Name: role_permission_versions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.role_permission_versions (
    id integer NOT NULL,
    role character varying(50) NOT NULL,
    "versionNumber" integer NOT NULL,
    modules jsonb NOT NULL,
    dashboard jsonb NOT NULL,
    "createdBy" character varying(255) NOT NULL,
    "createdByName" character varying(255) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.role_permission_versions OWNER TO postgres;

--
-- Name: role_permission_versions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.role_permission_versions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.role_permission_versions_id_seq OWNER TO postgres;

--
-- Name: role_permission_versions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.role_permission_versions_id_seq OWNED BY public.role_permission_versions.id;


--
-- Name: role_permissions_new; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.role_permissions_new (
    id integer NOT NULL,
    company_role_id integer NOT NULL,
    module_key character varying(50) NOT NULL,
    action character varying(20) NOT NULL,
    allow boolean DEFAULT true
);


ALTER TABLE public.role_permissions_new OWNER TO postgres;

--
-- Name: role_permissions_new_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.role_permissions_new_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.role_permissions_new_id_seq OWNER TO postgres;

--
-- Name: role_permissions_new_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.role_permissions_new_id_seq OWNED BY public.role_permissions_new.id;


--
-- Name: role_templates; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.role_templates (
    id integer NOT NULL,
    key character varying(50) NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    is_system_default boolean DEFAULT false,
    permissions_version integer DEFAULT 1,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.role_templates OWNER TO postgres;

--
-- Name: role_templates_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.role_templates_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.role_templates_id_seq OWNER TO postgres;

--
-- Name: role_templates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.role_templates_id_seq OWNED BY public.role_templates.id;


--
-- Name: roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.roles (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    permissions jsonb,
    level integer DEFAULT 1,
    status public.role_status DEFAULT 'active'::public.role_status,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.roles OWNER TO postgres;

--
-- Name: TABLE roles; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.roles IS 'Role definitions with JSON-based permissions';


--
-- Name: roles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.roles_id_seq OWNER TO postgres;

--
-- Name: roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.roles_id_seq OWNED BY public.roles.id;


--
-- Name: system_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.system_settings (
    id integer NOT NULL,
    setting_key character varying(100) NOT NULL,
    setting_value text,
    setting_type character varying(50),
    description text,
    is_public boolean DEFAULT false,
    updated_by bigint,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.system_settings OWNER TO postgres;

--
-- Name: system_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.system_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.system_settings_id_seq OWNER TO postgres;

--
-- Name: system_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.system_settings_id_seq OWNED BY public.system_settings.id;


--
-- Name: template_permissions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.template_permissions (
    id integer NOT NULL,
    template_id integer NOT NULL,
    module_key character varying(50) NOT NULL,
    action character varying(20) NOT NULL,
    allow boolean DEFAULT true
);


ALTER TABLE public.template_permissions OWNER TO postgres;

--
-- Name: template_permissions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.template_permissions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.template_permissions_id_seq OWNER TO postgres;

--
-- Name: template_permissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.template_permissions_id_seq OWNED BY public.template_permissions.id;


--
-- Name: user_feature_exceptions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_feature_exceptions (
    id integer NOT NULL,
    user_id integer NOT NULL,
    feature_key character varying(100) NOT NULL,
    enabled boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.user_feature_exceptions OWNER TO postgres;

--
-- Name: user_feature_exceptions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.user_feature_exceptions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.user_feature_exceptions_id_seq OWNER TO postgres;

--
-- Name: user_feature_exceptions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.user_feature_exceptions_id_seq OWNED BY public.user_feature_exceptions.id;


--
-- Name: user_module_exceptions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_module_exceptions (
    id integer NOT NULL,
    user_id integer NOT NULL,
    module_key character varying(50) NOT NULL,
    enabled boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.user_module_exceptions OWNER TO postgres;

--
-- Name: user_module_exceptions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.user_module_exceptions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.user_module_exceptions_id_seq OWNER TO postgres;

--
-- Name: user_module_exceptions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.user_module_exceptions_id_seq OWNED BY public.user_module_exceptions.id;


--
-- Name: user_permissions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_permissions (
    id integer NOT NULL,
    user_id bigint NOT NULL,
    permission character varying(100) NOT NULL,
    granted_by bigint NOT NULL,
    granted_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    expires_at timestamp without time zone
);


ALTER TABLE public.user_permissions OWNER TO postgres;

--
-- Name: user_permissions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.user_permissions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.user_permissions_id_seq OWNER TO postgres;

--
-- Name: user_permissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.user_permissions_id_seq OWNED BY public.user_permissions.id;


--
-- Name: user_role_assignments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_role_assignments (
    id integer NOT NULL,
    user_id integer NOT NULL,
    company_role_id integer NOT NULL,
    assigned_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.user_role_assignments OWNER TO postgres;

--
-- Name: user_role_assignments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.user_role_assignments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.user_role_assignments_id_seq OWNER TO postgres;

--
-- Name: user_role_assignments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.user_role_assignments_id_seq OWNED BY public.user_role_assignments.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id bigint NOT NULL,
    employee_code character varying(20),
    name character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    department_id integer,
    password character varying(255) NOT NULL,
    role public.user_role DEFAULT 'executive'::public.user_role,
    department character varying(100),
    mobile character varying(20),
    employee_id character varying(50),
    hire_date date,
    employment_type public.user_employment_type DEFAULT 'permanent'::public.user_employment_type,
    employee_status public.user_employee_status DEFAULT 'active'::public.user_employee_status,
    manager_id integer,
    last_login_at timestamp without time zone,
    login_count integer DEFAULT 0,
    is_active boolean DEFAULT true,
    profile_picture character varying(500),
    timezone character varying(50) DEFAULT 'Asia/Kolkata'::character varying,
    preferences jsonb,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    company_id integer DEFAULT 1,
    is_system_owner boolean DEFAULT false,
    is_tenant_admin boolean DEFAULT false,
    is_temporary_password boolean DEFAULT false,
    password_reset_token character varying(255),
    password_reset_expires timestamp without time zone,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: TABLE users; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.users IS 'User accounts with authentication and profile information';


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: vendor_documents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vendor_documents (
    id integer NOT NULL,
    vendor_id integer NOT NULL,
    document_type character varying(100) NOT NULL,
    document_name character varying(255) NOT NULL,
    file_path character varying(500) NOT NULL,
    file_size bigint,
    uploaded_by bigint,
    uploaded_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    expiry_date date,
    status character varying(20) DEFAULT 'active'::character varying
);


ALTER TABLE public.vendor_documents OWNER TO postgres;

--
-- Name: vendor_documents_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.vendor_documents_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.vendor_documents_id_seq OWNER TO postgres;

--
-- Name: vendor_documents_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.vendor_documents_id_seq OWNED BY public.vendor_documents.id;


--
-- Name: vendor_performance; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vendor_performance (
    id integer NOT NULL,
    vendor_id integer NOT NULL,
    rating numeric(3,2),
    review_text text,
    reviewed_by bigint,
    reviewed_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.vendor_performance OWNER TO postgres;

--
-- Name: vendor_performance_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.vendor_performance_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.vendor_performance_id_seq OWNER TO postgres;

--
-- Name: vendor_performance_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.vendor_performance_id_seq OWNED BY public.vendor_performance.id;


--
-- Name: vendors; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vendors (
    id integer NOT NULL,
    vendor_id character varying(20),
    vendor_name character varying(255) NOT NULL,
    contact_person character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    phone character varying(20) NOT NULL,
    escalation_contact_name character varying(255),
    escalation_contact_phone character varying(20),
    vendor_type public.vendor_type NOT NULL,
    type public.vendor_type,
    locations_covered text,
    service_locations text,
    address text,
    city character varying(100),
    country character varying(100),
    website character varying(255),
    contract_start_date date,
    contract_end_date date,
    contract_expiry date,
    license_expiry date,
    tax_document_expiry date,
    status public.vendor_status DEFAULT 'Active'::public.vendor_status,
    rate_sheet_file character varying(500),
    contract_document character varying(255),
    license_document character varying(255),
    tax_document character varying(255),
    rating numeric(3,2) DEFAULT 0.00,
    markup_percentage numeric(5,2) DEFAULT 5.00,
    ground_contact_name character varying(100),
    ground_contact_phone character varying(20),
    ground_contact character varying(255),
    ground_phone character varying(20),
    locations text,
    created_by bigint,
    updated_by bigint,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.vendors OWNER TO postgres;

--
-- Name: TABLE vendors; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.vendors IS 'Vendor master data with contact and contract information';


--
-- Name: vendors_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.vendors_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.vendors_id_seq OWNER TO postgres;

--
-- Name: vendors_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.vendors_id_seq OWNED BY public.vendors.id;


--
-- Name: activities id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activities ALTER COLUMN id SET DEFAULT nextval('public.activities_id_seq'::regclass);


--
-- Name: activity_categories id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_categories ALTER COLUMN id SET DEFAULT nextval('public.activity_categories_id_seq'::regclass);


--
-- Name: activity_cities id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_cities ALTER COLUMN id SET DEFAULT nextval('public.activity_cities_id_seq'::regclass);


--
-- Name: activity_custom_field_values id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_custom_field_values ALTER COLUMN id SET DEFAULT nextval('public.activity_custom_field_values_id_seq'::regclass);


--
-- Name: activity_custom_fields id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_custom_fields ALTER COLUMN id SET DEFAULT nextval('public.activity_custom_fields_id_seq'::regclass);


--
-- Name: activity_destinations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_destinations ALTER COLUMN id SET DEFAULT nextval('public.activity_destinations_id_seq'::regclass);


--
-- Name: activity_tags id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_tags ALTER COLUMN id SET DEFAULT nextval('public.activity_tags_id_seq'::regclass);


--
-- Name: ai_chat_sessions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ai_chat_sessions ALTER COLUMN id SET DEFAULT nextval('public.ai_chat_sessions_id_seq'::regclass);


--
-- Name: attendance_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance_logs ALTER COLUMN id SET DEFAULT nextval('public.attendance_logs_id_seq'::regclass);


--
-- Name: audit_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs ALTER COLUMN id SET DEFAULT nextval('public.audit_logs_id_seq'::regclass);


--
-- Name: companies id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.companies ALTER COLUMN id SET DEFAULT nextval('public.companies_id_seq'::regclass);


--
-- Name: company_features id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_features ALTER COLUMN id SET DEFAULT nextval('public.company_features_id_seq'::regclass);


--
-- Name: company_modules id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_modules ALTER COLUMN id SET DEFAULT nextval('public.company_modules_id_seq'::regclass);


--
-- Name: company_roles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_roles ALTER COLUMN id SET DEFAULT nextval('public.company_roles_id_seq'::regclass);


--
-- Name: company_settings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_settings ALTER COLUMN id SET DEFAULT nextval('public.company_settings_id_seq'::regclass);


--
-- Name: departments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments ALTER COLUMN id SET DEFAULT nextval('public.departments_id_seq'::regclass);


--
-- Name: employee_addresses id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_addresses ALTER COLUMN id SET DEFAULT nextval('public.employee_addresses_id_seq'::regclass);


--
-- Name: employee_bank_accounts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_bank_accounts ALTER COLUMN id SET DEFAULT nextval('public.employee_bank_accounts_id_seq'::regclass);


--
-- Name: employee_documents id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_documents ALTER COLUMN id SET DEFAULT nextval('public.employee_documents_id_seq'::regclass);


--
-- Name: employee_master id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_master ALTER COLUMN id SET DEFAULT nextval('public.employee_master_id_seq'::regclass);


--
-- Name: employee_positions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_positions ALTER COLUMN id SET DEFAULT nextval('public.employee_positions_id_seq'::regclass);


--
-- Name: enhanced_activities id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.enhanced_activities ALTER COLUMN id SET DEFAULT nextval('public.enhanced_activities_id_seq'::regclass);


--
-- Name: hr_audit_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hr_audit_logs ALTER COLUMN id SET DEFAULT nextval('public.hr_audit_logs_id_seq'::regclass);


--
-- Name: hr_roles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hr_roles ALTER COLUMN id SET DEFAULT nextval('public.hr_roles_id_seq'::regclass);


--
-- Name: lead_activity_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_activity_logs ALTER COLUMN id SET DEFAULT nextval('public.lead_activity_logs_id_seq'::regclass);


--
-- Name: lead_assignment_rules id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_assignment_rules ALTER COLUMN id SET DEFAULT nextval('public.lead_assignment_rules_id_seq'::regclass);


--
-- Name: lead_sources id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_sources ALTER COLUMN id SET DEFAULT nextval('public.lead_sources_id_seq'::regclass);


--
-- Name: leads id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads ALTER COLUMN id SET DEFAULT nextval('public.leads_id_seq'::regclass);


--
-- Name: leave_requests id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_requests ALTER COLUMN id SET DEFAULT nextval('public.leave_requests_id_seq'::regclass);


--
-- Name: migrations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.migrations ALTER COLUMN id SET DEFAULT nextval('public.migrations_id_seq'::regclass);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Name: quote_activity_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_activity_logs ALTER COLUMN id SET DEFAULT nextval('public.quote_activity_logs_id_seq'::regclass);


--
-- Name: quote_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_items ALTER COLUMN id SET DEFAULT nextval('public.quote_items_id_seq'::regclass);


--
-- Name: quotes id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quotes ALTER COLUMN id SET DEFAULT nextval('public.quotes_id_seq'::regclass);


--
-- Name: role_feature_permissions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_feature_permissions ALTER COLUMN id SET DEFAULT nextval('public.role_feature_permissions_id_seq'::regclass);


--
-- Name: role_permission_audit_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permission_audit_logs ALTER COLUMN id SET DEFAULT nextval('public.role_permission_audit_logs_id_seq'::regclass);


--
-- Name: role_permission_versions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permission_versions ALTER COLUMN id SET DEFAULT nextval('public.role_permission_versions_id_seq'::regclass);


--
-- Name: role_permissions_new id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permissions_new ALTER COLUMN id SET DEFAULT nextval('public.role_permissions_new_id_seq'::regclass);


--
-- Name: role_templates id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_templates ALTER COLUMN id SET DEFAULT nextval('public.role_templates_id_seq'::regclass);


--
-- Name: roles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles ALTER COLUMN id SET DEFAULT nextval('public.roles_id_seq'::regclass);


--
-- Name: system_settings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_settings ALTER COLUMN id SET DEFAULT nextval('public.system_settings_id_seq'::regclass);


--
-- Name: template_permissions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.template_permissions ALTER COLUMN id SET DEFAULT nextval('public.template_permissions_id_seq'::regclass);


--
-- Name: user_feature_exceptions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_feature_exceptions ALTER COLUMN id SET DEFAULT nextval('public.user_feature_exceptions_id_seq'::regclass);


--
-- Name: user_module_exceptions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_module_exceptions ALTER COLUMN id SET DEFAULT nextval('public.user_module_exceptions_id_seq'::regclass);


--
-- Name: user_permissions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_permissions ALTER COLUMN id SET DEFAULT nextval('public.user_permissions_id_seq'::regclass);


--
-- Name: user_role_assignments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_role_assignments ALTER COLUMN id SET DEFAULT nextval('public.user_role_assignments_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: vendor_documents id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_documents ALTER COLUMN id SET DEFAULT nextval('public.vendor_documents_id_seq'::regclass);


--
-- Name: vendor_performance id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_performance ALTER COLUMN id SET DEFAULT nextval('public.vendor_performance_id_seq'::regclass);


--
-- Name: vendors id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendors ALTER COLUMN id SET DEFAULT nextval('public.vendors_id_seq'::regclass);


--
-- Name: migrations PK_8c82d7f526340ab734260ea46be; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.migrations
    ADD CONSTRAINT "PK_8c82d7f526340ab734260ea46be" PRIMARY KEY (id);


--
-- Name: activities activities_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activities
    ADD CONSTRAINT activities_pkey PRIMARY KEY (id);


--
-- Name: activity_categories activity_categories_category_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_categories
    ADD CONSTRAINT activity_categories_category_name_key UNIQUE (category_name);


--
-- Name: activity_categories activity_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_categories
    ADD CONSTRAINT activity_categories_pkey PRIMARY KEY (id);


--
-- Name: activity_cities activity_cities_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_cities
    ADD CONSTRAINT activity_cities_pkey PRIMARY KEY (id);


--
-- Name: activity_custom_field_values activity_custom_field_values_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_custom_field_values
    ADD CONSTRAINT activity_custom_field_values_pkey PRIMARY KEY (id);


--
-- Name: activity_custom_fields activity_custom_fields_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_custom_fields
    ADD CONSTRAINT activity_custom_fields_pkey PRIMARY KEY (id);


--
-- Name: activity_destinations activity_destinations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_destinations
    ADD CONSTRAINT activity_destinations_pkey PRIMARY KEY (id);


--
-- Name: activity_tags activity_tags_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_tags
    ADD CONSTRAINT activity_tags_pkey PRIMARY KEY (id);


--
-- Name: activity_tags activity_tags_tag_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_tags
    ADD CONSTRAINT activity_tags_tag_name_key UNIQUE (tag_name);


--
-- Name: ai_chat_sessions ai_chat_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ai_chat_sessions
    ADD CONSTRAINT ai_chat_sessions_pkey PRIMARY KEY (id);


--
-- Name: attendance_logs attendance_logs_emp_id_date_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance_logs
    ADD CONSTRAINT attendance_logs_emp_id_date_key UNIQUE (emp_id, date);


--
-- Name: attendance_logs attendance_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance_logs
    ADD CONSTRAINT attendance_logs_pkey PRIMARY KEY (id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: companies companies_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.companies
    ADD CONSTRAINT companies_pkey PRIMARY KEY (id);


--
-- Name: companies companies_slug_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.companies
    ADD CONSTRAINT companies_slug_key UNIQUE (slug);


--
-- Name: company_code_counters company_code_counters_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_code_counters
    ADD CONSTRAINT company_code_counters_pkey PRIMARY KEY (company_id, resource);


--
-- Name: company_features company_features_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_features
    ADD CONSTRAINT company_features_pkey PRIMARY KEY (id);


--
-- Name: company_modules company_modules_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_modules
    ADD CONSTRAINT company_modules_pkey PRIMARY KEY (id);


--
-- Name: company_roles company_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_roles
    ADD CONSTRAINT company_roles_pkey PRIMARY KEY (id);


--
-- Name: company_settings company_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_settings
    ADD CONSTRAINT company_settings_pkey PRIMARY KEY (id);


--
-- Name: departments departments_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_name_key UNIQUE (name);


--
-- Name: departments departments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_pkey PRIMARY KEY (id);


--
-- Name: employee_addresses employee_addresses_employee_id_type_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_addresses
    ADD CONSTRAINT employee_addresses_employee_id_type_key UNIQUE (employee_id, type);


--
-- Name: employee_addresses employee_addresses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_addresses
    ADD CONSTRAINT employee_addresses_pkey PRIMARY KEY (id);


--
-- Name: employee_bank_accounts employee_bank_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_bank_accounts
    ADD CONSTRAINT employee_bank_accounts_pkey PRIMARY KEY (id);


--
-- Name: employee_code_sequences employee_code_sequences_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_code_sequences
    ADD CONSTRAINT employee_code_sequences_pkey PRIMARY KEY (company_id);


--
-- Name: employee_documents employee_documents_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_documents
    ADD CONSTRAINT employee_documents_pkey PRIMARY KEY (id);


--
-- Name: employee_master employee_master_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_master
    ADD CONSTRAINT employee_master_email_key UNIQUE (email);


--
-- Name: employee_master employee_master_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_master
    ADD CONSTRAINT employee_master_pkey PRIMARY KEY (id);


--
-- Name: employee_positions employee_positions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_positions
    ADD CONSTRAINT employee_positions_pkey PRIMARY KEY (id);


--
-- Name: enhanced_activities enhanced_activities_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.enhanced_activities
    ADD CONSTRAINT enhanced_activities_pkey PRIMARY KEY (id);


--
-- Name: features features_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.features
    ADD CONSTRAINT features_pkey PRIMARY KEY (key);


--
-- Name: hr_audit_logs hr_audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hr_audit_logs
    ADD CONSTRAINT hr_audit_logs_pkey PRIMARY KEY (id);


--
-- Name: hr_roles hr_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hr_roles
    ADD CONSTRAINT hr_roles_pkey PRIMARY KEY (id);


--
-- Name: lead_activity_logs lead_activity_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_activity_logs
    ADD CONSTRAINT lead_activity_logs_pkey PRIMARY KEY (id);


--
-- Name: lead_assignment_rules lead_assignment_rules_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_assignment_rules
    ADD CONSTRAINT lead_assignment_rules_pkey PRIMARY KEY (id);


--
-- Name: lead_sources lead_sources_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_sources
    ADD CONSTRAINT lead_sources_pkey PRIMARY KEY (id);


--
-- Name: lead_sources lead_sources_source_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_sources
    ADD CONSTRAINT lead_sources_source_name_key UNIQUE (source_name);


--
-- Name: leads leads_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_pkey PRIMARY KEY (id);


--
-- Name: leave_requests leave_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_requests
    ADD CONSTRAINT leave_requests_pkey PRIMARY KEY (id);


--
-- Name: modules modules_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.modules
    ADD CONSTRAINT modules_pkey PRIMARY KEY (key);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: quote_activity_logs quote_activity_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_activity_logs
    ADD CONSTRAINT quote_activity_logs_pkey PRIMARY KEY (id);


--
-- Name: quote_items quote_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_items
    ADD CONSTRAINT quote_items_pkey PRIMARY KEY (id);


--
-- Name: quotes quotes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT quotes_pkey PRIMARY KEY (id);


--
-- Name: quotes quotes_quote_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT quotes_quote_number_key UNIQUE (quote_number);


--
-- Name: role_feature_permissions role_feature_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_feature_permissions
    ADD CONSTRAINT role_feature_permissions_pkey PRIMARY KEY (id);


--
-- Name: role_permission_audit_logs role_permission_audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permission_audit_logs
    ADD CONSTRAINT role_permission_audit_logs_pkey PRIMARY KEY (id);


--
-- Name: role_permission_versions role_permission_versions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permission_versions
    ADD CONSTRAINT role_permission_versions_pkey PRIMARY KEY (id);


--
-- Name: role_permissions_new role_permissions_new_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permissions_new
    ADD CONSTRAINT role_permissions_new_pkey PRIMARY KEY (id);


--
-- Name: role_templates role_templates_key_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_templates
    ADD CONSTRAINT role_templates_key_key UNIQUE (key);


--
-- Name: role_templates role_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_templates
    ADD CONSTRAINT role_templates_pkey PRIMARY KEY (id);


--
-- Name: roles roles_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_name_key UNIQUE (name);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- Name: system_settings system_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_settings
    ADD CONSTRAINT system_settings_pkey PRIMARY KEY (id);


--
-- Name: system_settings system_settings_setting_key_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_settings
    ADD CONSTRAINT system_settings_setting_key_key UNIQUE (setting_key);


--
-- Name: template_permissions template_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.template_permissions
    ADD CONSTRAINT template_permissions_pkey PRIMARY KEY (id);


--
-- Name: departments uniq_departments_company_code; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT uniq_departments_company_code UNIQUE (company_id, code);


--
-- Name: employee_master uniq_employee_master_company_code; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_master
    ADD CONSTRAINT uniq_employee_master_company_code UNIQUE (company_id, emp_code);


--
-- Name: hr_roles uniq_hr_roles_company_code; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hr_roles
    ADD CONSTRAINT uniq_hr_roles_company_code UNIQUE (company_id, code);


--
-- Name: role_feature_permissions uq_role_feature_permissions_company_role_feature; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_feature_permissions
    ADD CONSTRAINT uq_role_feature_permissions_company_role_feature UNIQUE (company_role_id, feature_key);


--
-- Name: template_permissions uq_template_permission; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.template_permissions
    ADD CONSTRAINT uq_template_permission UNIQUE (template_id, module_key, action);


--
-- Name: user_feature_exceptions user_feature_exceptions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_feature_exceptions
    ADD CONSTRAINT user_feature_exceptions_pkey PRIMARY KEY (id);


--
-- Name: user_module_exceptions user_module_exceptions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_module_exceptions
    ADD CONSTRAINT user_module_exceptions_pkey PRIMARY KEY (id);


--
-- Name: user_permissions user_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_permissions
    ADD CONSTRAINT user_permissions_pkey PRIMARY KEY (id);


--
-- Name: user_role_assignments user_role_assignments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_role_assignments
    ADD CONSTRAINT user_role_assignments_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: vendor_documents vendor_documents_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_documents
    ADD CONSTRAINT vendor_documents_pkey PRIMARY KEY (id);


--
-- Name: vendor_performance vendor_performance_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_performance
    ADD CONSTRAINT vendor_performance_pkey PRIMARY KEY (id);


--
-- Name: vendors vendors_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendors
    ADD CONSTRAINT vendors_pkey PRIMARY KEY (id);


--
-- Name: vendors vendors_vendor_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendors
    ADD CONSTRAINT vendors_vendor_id_key UNIQUE (vendor_id);


--
-- Name: IDX_audit_logs_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_audit_logs_created_at" ON public.role_permission_audit_logs USING btree (created_at);


--
-- Name: IDX_audit_logs_role; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_audit_logs_role" ON public.role_permission_audit_logs USING btree (role);


--
-- Name: IDX_versions_role; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_versions_role" ON public.role_permission_versions USING btree (role);


--
-- Name: IDX_versions_role_version; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_versions_role_version" ON public.role_permission_versions USING btree (role, "versionNumber");


--
-- Name: idx_attendance_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_attendance_date ON public.attendance_logs USING btree (date);


--
-- Name: idx_attendance_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_attendance_status ON public.attendance_logs USING btree (status);


--
-- Name: idx_audit_logs_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_audit_logs_created_at ON public.audit_logs USING btree (created_at);


--
-- Name: idx_audit_logs_table_name; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_audit_logs_table_name ON public.audit_logs USING btree (table_name);


--
-- Name: idx_audit_logs_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_audit_logs_user_id ON public.audit_logs USING btree (user_id);


--
-- Name: idx_companies_slug; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_companies_slug ON public.companies USING btree (slug);


--
-- Name: idx_companies_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_companies_status ON public.companies USING btree (status);


--
-- Name: idx_company_features_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_company_features_company ON public.company_features USING btree (company_id);


--
-- Name: idx_company_modules_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_company_modules_company ON public.company_modules USING btree (company_id);


--
-- Name: idx_company_roles_company_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_company_roles_company_id ON public.company_roles USING btree (company_id);


--
-- Name: idx_company_roles_department_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_company_roles_department_id ON public.company_roles USING btree (department_id);


--
-- Name: idx_departments_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_departments_active ON public.departments USING btree (is_active);


--
-- Name: idx_departments_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_departments_code ON public.departments USING btree (code);


--
-- Name: idx_departments_company_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_departments_company_id ON public.departments USING btree (company_id);


--
-- Name: idx_departments_is_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_departments_is_active ON public.departments USING btree (is_active);


--
-- Name: idx_departments_name; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_departments_name ON public.departments USING btree (name);


--
-- Name: idx_employee_active_dept; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_active_dept ON public.employee_master USING btree (department_id) WHERE (((status)::text = 'permanent'::text) OR ((status)::text = 'contract'::text) OR ((status)::text = 'probation'::text));


--
-- Name: idx_employee_addresses_emp; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_addresses_emp ON public.employee_addresses USING btree (employee_id);


--
-- Name: idx_employee_addresses_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_addresses_type ON public.employee_addresses USING btree (type);


--
-- Name: idx_employee_bank_emp; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_bank_emp ON public.employee_bank_accounts USING btree (employee_id);


--
-- Name: idx_employee_department; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_department ON public.employee_master USING btree (department);


--
-- Name: idx_employee_dept_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_dept_id ON public.employee_master USING btree (department_id);


--
-- Name: idx_employee_dept_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_dept_status ON public.employee_master USING btree (department_id, status);


--
-- Name: idx_employee_documents_emp; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_documents_emp ON public.employee_documents USING btree (employee_id);


--
-- Name: idx_employee_documents_emp_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_documents_emp_type ON public.employee_documents USING btree (employee_id, doc_type);


--
-- Name: idx_employee_documents_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_documents_status ON public.employee_documents USING btree (status);


--
-- Name: idx_employee_documents_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_documents_type ON public.employee_documents USING btree (doc_type);


--
-- Name: idx_employee_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_email ON public.employee_master USING btree (email);


--
-- Name: idx_employee_emp_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_emp_code ON public.employee_master USING btree (emp_code);


--
-- Name: idx_employee_exit_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_exit_date ON public.employee_master USING btree (exit_date);


--
-- Name: idx_employee_phone; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_phone ON public.employee_master USING btree (phone);


--
-- Name: idx_employee_positions_emp; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_positions_emp ON public.employee_positions USING btree (employee_id);


--
-- Name: idx_employee_positions_emp_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_positions_emp_date ON public.employee_positions USING btree (employee_id, start_date DESC);


--
-- Name: idx_employee_role_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_role_id ON public.employee_master USING btree (role_id);


--
-- Name: idx_employee_role_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_role_status ON public.employee_master USING btree (role_id, status);


--
-- Name: idx_employee_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_employee_status ON public.employee_master USING btree (status);


--
-- Name: idx_enhanced_activities_category; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_enhanced_activities_category ON public.enhanced_activities USING btree (category);


--
-- Name: idx_enhanced_activities_city; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_enhanced_activities_city ON public.enhanced_activities USING btree (city_name);


--
-- Name: idx_enhanced_activities_destination; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_enhanced_activities_destination ON public.enhanced_activities USING btree (destination);


--
-- Name: idx_enhanced_activities_rate_valid_till; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_enhanced_activities_rate_valid_till ON public.enhanced_activities USING btree (rate_valid_till);


--
-- Name: idx_enhanced_activities_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_enhanced_activities_status ON public.enhanced_activities USING btree (status);


--
-- Name: idx_enhanced_activities_vendor; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_enhanced_activities_vendor ON public.enhanced_activities USING btree (vendor_name);


--
-- Name: idx_hr_audit_action; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_hr_audit_action ON public.hr_audit_logs USING btree (action);


--
-- Name: idx_hr_audit_actor; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_hr_audit_actor ON public.hr_audit_logs USING btree (actor_user_id);


--
-- Name: idx_hr_audit_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_hr_audit_created ON public.hr_audit_logs USING btree (created_at DESC);


--
-- Name: idx_hr_audit_target; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_hr_audit_target ON public.hr_audit_logs USING btree (target_employee_id);


--
-- Name: idx_hr_roles_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_hr_roles_active ON public.hr_roles USING btree (is_active);


--
-- Name: idx_hr_roles_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_hr_roles_code ON public.hr_roles USING btree (code);


--
-- Name: idx_hr_roles_name; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_hr_roles_name ON public.hr_roles USING btree (name);


--
-- Name: idx_lead_activity_logs_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_lead_activity_logs_created_at ON public.lead_activity_logs USING btree (created_at);


--
-- Name: idx_lead_activity_logs_lead_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_lead_activity_logs_lead_id ON public.lead_activity_logs USING btree (lead_id);


--
-- Name: idx_leads_assigned_to; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_leads_assigned_to ON public.leads USING btree (assigned_to);


--
-- Name: idx_leads_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_leads_created_at ON public.leads USING btree (created_at);


--
-- Name: idx_leads_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_leads_email ON public.leads USING btree (email);


--
-- Name: idx_leads_mobile; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_leads_mobile ON public.leads USING btree (mobile);


--
-- Name: idx_leads_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_leads_status ON public.leads USING btree (status);


--
-- Name: idx_leads_travel_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_leads_travel_date ON public.leads USING btree (travel_date);


--
-- Name: idx_leave_emp_start; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_leave_emp_start ON public.leave_requests USING btree (emp_id, start_date);


--
-- Name: idx_leave_start_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_leave_start_date ON public.leave_requests USING btree (start_date);


--
-- Name: idx_leave_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_leave_status ON public.leave_requests USING btree (status);


--
-- Name: idx_notifications_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_notifications_created_at ON public.notifications USING btree (created_at);


--
-- Name: idx_notifications_is_read; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_notifications_is_read ON public.notifications USING btree (is_read);


--
-- Name: idx_notifications_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_notifications_user_id ON public.notifications USING btree (user_id);


--
-- Name: idx_quote_items_quote_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_quote_items_quote_id ON public.quote_items USING btree (quote_id);


--
-- Name: idx_quotes_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_quotes_created_at ON public.quotes USING btree (created_at);


--
-- Name: idx_quotes_lead_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_quotes_lead_id ON public.quotes USING btree (lead_id);


--
-- Name: idx_quotes_quote_number; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_quotes_quote_number ON public.quotes USING btree (quote_number);


--
-- Name: idx_quotes_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_quotes_status ON public.quotes USING btree (status);


--
-- Name: idx_role_feature_permissions_company_role; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_role_feature_permissions_company_role ON public.role_feature_permissions USING btree (company_role_id);


--
-- Name: idx_role_permissions_new_role; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_role_permissions_new_role ON public.role_permissions_new USING btree (company_role_id);


--
-- Name: idx_template_permissions_template_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_template_permissions_template_id ON public.template_permissions USING btree (template_id);


--
-- Name: idx_user_feature_exceptions_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_user_feature_exceptions_user ON public.user_feature_exceptions USING btree (user_id);


--
-- Name: idx_user_module_exceptions_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_user_module_exceptions_user ON public.user_module_exceptions USING btree (user_id);


--
-- Name: idx_user_permissions_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_user_permissions_user_id ON public.user_permissions USING btree (user_id);


--
-- Name: idx_user_role_assignments_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_user_role_assignments_user ON public.user_role_assignments USING btree (user_id);


--
-- Name: idx_users_company_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_company_id ON public.users USING btree (company_id);


--
-- Name: idx_users_department_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_department_id ON public.users USING btree (department_id);


--
-- Name: idx_users_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_email ON public.users USING btree (email);


--
-- Name: idx_users_manager_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_manager_id ON public.users USING btree (manager_id);


--
-- Name: idx_users_role; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_role ON public.users USING btree (role);


--
-- Name: idx_vendors_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_vendors_status ON public.vendors USING btree (status);


--
-- Name: idx_vendors_vendor_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_vendors_vendor_id ON public.vendors USING btree (vendor_id);


--
-- Name: idx_vendors_vendor_name; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_vendors_vendor_name ON public.vendors USING btree (vendor_name);


--
-- Name: idx_vendors_vendor_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_vendors_vendor_type ON public.vendors USING btree (vendor_type);


--
-- Name: uq_company_features_company_feature; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_company_features_company_feature ON public.company_features USING btree (company_id, feature_key);


--
-- Name: uq_company_modules_company_module; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_company_modules_company_module ON public.company_modules USING btree (company_id, module_key);


--
-- Name: uq_departments_company_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_departments_company_code ON public.departments USING btree (company_id, code);


--
-- Name: uq_role_permissions_new_role_module_action; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_role_permissions_new_role_module_action ON public.role_permissions_new USING btree (company_role_id, module_key, action);


--
-- Name: uq_user_feature_exceptions_user_feature; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_user_feature_exceptions_user_feature ON public.user_feature_exceptions USING btree (user_id, feature_key);


--
-- Name: uq_user_module_exceptions_user_module; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_user_module_exceptions_user_module ON public.user_module_exceptions USING btree (user_id, module_key);


--
-- Name: uq_user_role_assignments_user_role; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_user_role_assignments_user_role ON public.user_role_assignments USING btree (user_id, company_role_id);


--
-- Name: activities update_activities_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_activities_updated_at BEFORE UPDATE ON public.activities FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: activity_custom_field_values update_activity_custom_field_values_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_activity_custom_field_values_updated_at BEFORE UPDATE ON public.activity_custom_field_values FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: activity_custom_fields update_activity_custom_fields_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_activity_custom_fields_updated_at BEFORE UPDATE ON public.activity_custom_fields FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: ai_chat_sessions update_ai_chat_sessions_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_ai_chat_sessions_updated_at BEFORE UPDATE ON public.ai_chat_sessions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: departments update_departments_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_departments_updated_at BEFORE UPDATE ON public.departments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: enhanced_activities update_enhanced_activities_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_enhanced_activities_updated_at BEFORE UPDATE ON public.enhanced_activities FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: lead_assignment_rules update_lead_assignment_rules_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_lead_assignment_rules_updated_at BEFORE UPDATE ON public.lead_assignment_rules FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: leads update_leads_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_leads_updated_at BEFORE UPDATE ON public.leads FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: quotes update_quotes_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_quotes_updated_at BEFORE UPDATE ON public.quotes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: roles update_roles_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_roles_updated_at BEFORE UPDATE ON public.roles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: users update_users_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: vendors update_vendors_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_vendors_updated_at BEFORE UPDATE ON public.vendors FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: attendance_logs attendance_logs_emp_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance_logs
    ADD CONSTRAINT attendance_logs_emp_id_fkey FOREIGN KEY (emp_id) REFERENCES public.employee_master(id) ON DELETE CASCADE;


--
-- Name: company_features company_features_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_features
    ADD CONSTRAINT company_features_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: company_features company_features_feature_key_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_features
    ADD CONSTRAINT company_features_feature_key_fkey FOREIGN KEY (feature_key) REFERENCES public.features(key) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: company_modules company_modules_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_modules
    ADD CONSTRAINT company_modules_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: company_modules company_modules_module_key_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_modules
    ADD CONSTRAINT company_modules_module_key_fkey FOREIGN KEY (module_key) REFERENCES public.modules(key) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: company_roles company_roles_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_roles
    ADD CONSTRAINT company_roles_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: employee_addresses employee_addresses_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_addresses
    ADD CONSTRAINT employee_addresses_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employee_master(id) ON DELETE CASCADE;


--
-- Name: employee_bank_accounts employee_bank_accounts_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_bank_accounts
    ADD CONSTRAINT employee_bank_accounts_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employee_master(id) ON DELETE CASCADE;


--
-- Name: employee_documents employee_documents_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_documents
    ADD CONSTRAINT employee_documents_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employee_master(id) ON DELETE CASCADE;


--
-- Name: employee_master employee_master_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_master
    ADD CONSTRAINT employee_master_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: employee_positions employee_positions_department_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_positions
    ADD CONSTRAINT employee_positions_department_id_fkey FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE SET NULL;


--
-- Name: employee_positions employee_positions_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_positions
    ADD CONSTRAINT employee_positions_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employee_master(id) ON DELETE CASCADE;


--
-- Name: employee_positions employee_positions_role_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_positions
    ADD CONSTRAINT employee_positions_role_id_fkey FOREIGN KEY (role_id) REFERENCES public.hr_roles(id) ON DELETE SET NULL;


--
-- Name: features features_module_key_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.features
    ADD CONSTRAINT features_module_key_fkey FOREIGN KEY (module_key) REFERENCES public.modules(key) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: activities fk_activities_created_by; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activities
    ADD CONSTRAINT fk_activities_created_by FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: activities fk_activities_destination; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activities
    ADD CONSTRAINT fk_activities_destination FOREIGN KEY (destination_id) REFERENCES public.activity_destinations(id) ON DELETE SET NULL;


--
-- Name: activity_custom_field_values fk_activity_custom_field_values_activity; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_custom_field_values
    ADD CONSTRAINT fk_activity_custom_field_values_activity FOREIGN KEY (activity_id) REFERENCES public.activities(id) ON DELETE CASCADE;


--
-- Name: activity_custom_field_values fk_activity_custom_field_values_field; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_custom_field_values
    ADD CONSTRAINT fk_activity_custom_field_values_field FOREIGN KEY (field_id) REFERENCES public.activity_custom_fields(id) ON DELETE CASCADE;


--
-- Name: ai_chat_sessions fk_ai_chat_sessions_lead; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ai_chat_sessions
    ADD CONSTRAINT fk_ai_chat_sessions_lead FOREIGN KEY (lead_id) REFERENCES public.leads(id) ON DELETE SET NULL;


--
-- Name: ai_chat_sessions fk_ai_chat_sessions_user; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ai_chat_sessions
    ADD CONSTRAINT fk_ai_chat_sessions_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: audit_logs fk_audit_logs_user; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT fk_audit_logs_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: companies fk_companies_tenant_admin; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.companies
    ADD CONSTRAINT fk_companies_tenant_admin FOREIGN KEY (tenant_admin_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: departments fk_departments_company; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT fk_departments_company FOREIGN KEY (company_id) REFERENCES public.companies(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: departments fk_departments_manager; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT fk_departments_manager FOREIGN KEY (manager_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: departments fk_departments_parent; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT fk_departments_parent FOREIGN KEY (parent_department_id) REFERENCES public.departments(id) ON DELETE SET NULL;


--
-- Name: employee_master fk_employee_department; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_master
    ADD CONSTRAINT fk_employee_department FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE SET NULL;


--
-- Name: employee_master fk_employee_role; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_master
    ADD CONSTRAINT fk_employee_role FOREIGN KEY (role_id) REFERENCES public.hr_roles(id) ON DELETE SET NULL;


--
-- Name: enhanced_activities fk_enhanced_activities_created_by; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.enhanced_activities
    ADD CONSTRAINT fk_enhanced_activities_created_by FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: lead_activity_logs fk_lead_activity_logs_lead; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_activity_logs
    ADD CONSTRAINT fk_lead_activity_logs_lead FOREIGN KEY (lead_id) REFERENCES public.leads(id) ON DELETE CASCADE;


--
-- Name: lead_activity_logs fk_lead_activity_logs_user; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_activity_logs
    ADD CONSTRAINT fk_lead_activity_logs_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: lead_assignment_rules fk_lead_assignment_rules_assigned_to; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_assignment_rules
    ADD CONSTRAINT fk_lead_assignment_rules_assigned_to FOREIGN KEY (assigned_to) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: leads fk_leads_assigned_to; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT fk_leads_assigned_to FOREIGN KEY (assigned_to) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: leads fk_leads_created_by; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT fk_leads_created_by FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: leads fk_leads_source; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT fk_leads_source FOREIGN KEY (source_id) REFERENCES public.lead_sources(id) ON DELETE SET NULL;


--
-- Name: leads fk_leads_updated_by; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT fk_leads_updated_by FOREIGN KEY (updated_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: users fk_manager; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT fk_manager FOREIGN KEY (manager_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: notifications fk_notifications_user; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: quote_activity_logs fk_quote_activity_logs_quote; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_activity_logs
    ADD CONSTRAINT fk_quote_activity_logs_quote FOREIGN KEY (quote_id) REFERENCES public.quotes(id) ON DELETE CASCADE;


--
-- Name: quote_activity_logs fk_quote_activity_logs_user; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_activity_logs
    ADD CONSTRAINT fk_quote_activity_logs_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: quote_items fk_quote_items_quote; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_items
    ADD CONSTRAINT fk_quote_items_quote FOREIGN KEY (quote_id) REFERENCES public.quotes(id) ON DELETE CASCADE;


--
-- Name: quotes fk_quotes_approved_by; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT fk_quotes_approved_by FOREIGN KEY (approved_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: quotes fk_quotes_assigned_to; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT fk_quotes_assigned_to FOREIGN KEY (assigned_to) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: quotes fk_quotes_lead; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT fk_quotes_lead FOREIGN KEY (lead_id) REFERENCES public.leads(id) ON DELETE SET NULL;


--
-- Name: role_feature_permissions fk_role_feature_permissions_company_role; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_feature_permissions
    ADD CONSTRAINT fk_role_feature_permissions_company_role FOREIGN KEY (company_role_id) REFERENCES public.company_roles(id) ON DELETE CASCADE;


--
-- Name: role_feature_permissions fk_role_feature_permissions_feature; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_feature_permissions
    ADD CONSTRAINT fk_role_feature_permissions_feature FOREIGN KEY (feature_key) REFERENCES public.features(key) ON DELETE CASCADE;


--
-- Name: system_settings fk_system_settings_updated_by; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_settings
    ADD CONSTRAINT fk_system_settings_updated_by FOREIGN KEY (updated_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: template_permissions fk_template_permission_module; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.template_permissions
    ADD CONSTRAINT fk_template_permission_module FOREIGN KEY (module_key) REFERENCES public.modules(key) ON DELETE CASCADE;


--
-- Name: template_permissions fk_template_permission_template; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.template_permissions
    ADD CONSTRAINT fk_template_permission_template FOREIGN KEY (template_id) REFERENCES public.role_templates(id) ON DELETE CASCADE;


--
-- Name: user_feature_exceptions fk_user_feature_exceptions_feature; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_feature_exceptions
    ADD CONSTRAINT fk_user_feature_exceptions_feature FOREIGN KEY (feature_key) REFERENCES public.features(key) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: user_feature_exceptions fk_user_feature_exceptions_user; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_feature_exceptions
    ADD CONSTRAINT fk_user_feature_exceptions_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: user_module_exceptions fk_user_module_exceptions_module; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_module_exceptions
    ADD CONSTRAINT fk_user_module_exceptions_module FOREIGN KEY (module_key) REFERENCES public.modules(key) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: user_module_exceptions fk_user_module_exceptions_user; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_module_exceptions
    ADD CONSTRAINT fk_user_module_exceptions_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: user_permissions fk_user_permissions_granted_by; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_permissions
    ADD CONSTRAINT fk_user_permissions_granted_by FOREIGN KEY (granted_by) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: user_permissions fk_user_permissions_user; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_permissions
    ADD CONSTRAINT fk_user_permissions_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: user_role_assignments fk_user_role_assignments_role; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_role_assignments
    ADD CONSTRAINT fk_user_role_assignments_role FOREIGN KEY (company_role_id) REFERENCES public.company_roles(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: user_role_assignments fk_user_role_assignments_user; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_role_assignments
    ADD CONSTRAINT fk_user_role_assignments_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: vendor_documents fk_vendor_documents_uploaded_by; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_documents
    ADD CONSTRAINT fk_vendor_documents_uploaded_by FOREIGN KEY (uploaded_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: vendor_documents fk_vendor_documents_vendor; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_documents
    ADD CONSTRAINT fk_vendor_documents_vendor FOREIGN KEY (vendor_id) REFERENCES public.vendors(id) ON DELETE CASCADE;


--
-- Name: vendor_performance fk_vendor_performance_reviewed_by; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_performance
    ADD CONSTRAINT fk_vendor_performance_reviewed_by FOREIGN KEY (reviewed_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: vendor_performance fk_vendor_performance_vendor; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_performance
    ADD CONSTRAINT fk_vendor_performance_vendor FOREIGN KEY (vendor_id) REFERENCES public.vendors(id) ON DELETE CASCADE;


--
-- Name: vendors fk_vendors_created_by; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendors
    ADD CONSTRAINT fk_vendors_created_by FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: vendors fk_vendors_updated_by; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendors
    ADD CONSTRAINT fk_vendors_updated_by FOREIGN KEY (updated_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: leave_requests leave_requests_approved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_requests
    ADD CONSTRAINT leave_requests_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: leave_requests leave_requests_emp_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_requests
    ADD CONSTRAINT leave_requests_emp_id_fkey FOREIGN KEY (emp_id) REFERENCES public.employee_master(id) ON DELETE CASCADE;


--
-- Name: role_permissions_new role_permissions_new_company_role_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permissions_new
    ADD CONSTRAINT role_permissions_new_company_role_id_fkey FOREIGN KEY (company_role_id) REFERENCES public.company_roles(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: role_permissions_new role_permissions_new_module_key_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permissions_new
    ADD CONSTRAINT role_permissions_new_module_key_fkey FOREIGN KEY (module_key) REFERENCES public.modules(key) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict Xmin9heK3MWhc8QFlRJQ3gm9nNkEh7EeQ4pFuRz5w4M8id2Z3Luex7OwWfubSjm

