insert into public.companies (
  id, name, full_name, tagline, description, founded_year, employee_count,
  department_count, locations_count, website, industry, headquarters, address, phone, email
) values (
  '10000000-0000-4000-8000-000000000001',
  'Northstar',
  'Northstar Technologies, Inc.',
  'Building what’s next, together.',
  'Northstar is a global technology company helping teams do their best work through thoughtful software, trusted partnerships, and a commitment to lasting progress.',
  2012, 248, 8, 5, 'northstar.example', 'Technology', 'San Francisco, CA',
  '455 Mission Street, Suite 1800, San Francisco, CA 94105',
  '+1 (415) 555-0148', 'hello@northstar.example'
)
on conflict (id) do nothing;

insert into public.departments (id, company_id, name, lead_name, member_count, icon, color, description) values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'Engineering', 'Maya Chen', 68, 'code', 'blue', 'Builds and maintains the products and platforms our customers rely on.'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'Design', 'Jordan Lee', 24, 'palette', 'violet', 'Creates intuitive, accessible experiences across every Northstar product.'),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'Product', 'Alex Morgan', 21, 'layers', 'amber', 'Connects customer needs, business strategy, and product direction.'),
  ('20000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000001', 'Marketing', 'Sam Rivera', 32, 'megaphone', 'pink', 'Shares the Northstar story and builds meaningful customer relationships.'),
  ('20000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000001', 'People & Culture', 'Taylor Brooks', 18, 'heart', 'rose', 'Supports our people and shapes a culture where everyone can thrive.'),
  ('20000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000001', 'Sales', 'Chris Patel', 41, 'chart', 'green', 'Partners with organizations to help them get more from Northstar.'),
  ('20000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000001', 'Operations', 'Avery Kim', 26, 'settings', 'cyan', 'Keeps our business running smoothly, securely, and sustainably.'),
  ('20000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000001', 'Finance', 'Riley Adams', 18, 'wallet', 'orange', 'Guides financial planning and enables responsible company growth.')
on conflict (id) do nothing;

insert into public.employees (
  id, company_id, employee_code, full_name, email, job_title, location, color, department_id
) values
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'NS-0001', 'Maya Chen', 'maya.chen@northstar.example', 'VP of Engineering', 'San Francisco', 'blue', '20000000-0000-4000-8000-000000000001'),
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'NS-0002', 'Jordan Lee', 'jordan.lee@northstar.example', 'Head of Design', 'New York', 'violet', '20000000-0000-4000-8000-000000000002'),
  ('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'NS-0003', 'Alex Morgan', 'alex.morgan@northstar.example', 'Director of Product', 'San Francisco', 'amber', '20000000-0000-4000-8000-000000000003'),
  ('30000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000001', 'NS-0004', 'Sam Rivera', 'sam.rivera@northstar.example', 'Marketing Director', 'Austin', 'pink', '20000000-0000-4000-8000-000000000004'),
  ('30000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000001', 'NS-0005', 'Taylor Brooks', 'taylor.brooks@northstar.example', 'People Partner', 'New York', 'rose', '20000000-0000-4000-8000-000000000005'),
  ('30000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000001', 'NS-0006', 'Chris Patel', 'chris.patel@northstar.example', 'VP of Sales', 'London', 'green', '20000000-0000-4000-8000-000000000006'),
  ('30000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000001', 'NS-0007', 'Avery Kim', 'avery.kim@northstar.example', 'Operations Lead', 'San Francisco', 'cyan', '20000000-0000-4000-8000-000000000007'),
  ('30000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000001', 'NS-0008', 'Riley Adams', 'riley.adams@northstar.example', 'Finance Director', 'Chicago', 'orange', '20000000-0000-4000-8000-000000000008'),
  ('30000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000001', 'NS-0009', 'Noah Williams', 'noah.williams@northstar.example', 'Senior Software Engineer', 'London', 'blue', '20000000-0000-4000-8000-000000000001'),
  ('30000000-0000-4000-8000-000000000010', '10000000-0000-4000-8000-000000000001', 'NS-0010', 'Olivia Garcia', 'olivia.garcia@northstar.example', 'Product Designer', 'Austin', 'violet', '20000000-0000-4000-8000-000000000002'),
  ('30000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000001', 'NS-0011', 'Ethan Wilson', 'ethan.wilson@northstar.example', 'Account Executive', 'New York', 'green', '20000000-0000-4000-8000-000000000006'),
  ('30000000-0000-4000-8000-000000000012', '10000000-0000-4000-8000-000000000001', 'NS-0012', 'Isabella Martinez', 'isabella.martinez@northstar.example', 'Content Strategist', 'San Francisco', 'pink', '20000000-0000-4000-8000-000000000004')
on conflict (id) do nothing;

insert into public.announcements (
  id, company_id, category, title, content, excerpt, author, featured, published, created_at
) values
  ('40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'Company news', 'Northstar named one of the Best Places to Work', 'We’re proud to share that Northstar has been recognized for the people-first culture we’ve built together. Thank you for making this a place where everyone can do their best work.', '', 'People & Culture', true, true, '2026-12-09 09:00:00+00'),
  ('40000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'Events', 'Save the date: Winter all-hands', 'Join us on December 18 for a look back at the year, a few exciting updates, and time to celebrate everything we’ve accomplished as a team.', '', 'Internal Communications', false, true, '2026-12-07 09:00:00+00'),
  ('40000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'People', 'Welcome our newest Northstars', 'Please join us in welcoming the talented people who joined Northstar this month. We’re so glad you’re here.', '', 'People & Culture', false, true, '2026-12-02 09:00:00+00'),
  ('40000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000001', 'Benefits', 'A reminder: benefits enrollment closes Friday', 'There’s still time to review your benefits selections for the coming year. Visit the employee benefits portal before Friday’s deadline.', '', 'People & Culture', false, true, '2026-11-27 09:00:00+00')
on conflict (id) do nothing;

update public.announcements
set excerpt = content
where id in (
  '40000000-0000-4000-8000-000000000001',
  '40000000-0000-4000-8000-000000000002',
  '40000000-0000-4000-8000-000000000003',
  '40000000-0000-4000-8000-000000000004'
)
and excerpt = '';

insert into public.contacts (id, company_id, contact_type, name, description, email, icon, tone) values
  ('50000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'general', 'General inquiries', 'Questions about Northstar or getting in touch.', 'hello@northstar.example', 'building', 'blue'),
  ('50000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'people', 'People & Culture', 'People-related questions and employee support.', 'people@northstar.example', 'people', 'violet'),
  ('50000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'partnerships', 'Partnerships', 'Explore a partnership or business opportunity.', 'partners@northstar.example', 'partnerships', 'green'),
  ('50000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000001', 'press', 'Press & media', 'Media inquiries, interviews, and press resources.', 'press@northstar.example', 'press', 'amber')
on conflict (id) do nothing;
