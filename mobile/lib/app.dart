import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter_markdown/flutter_markdown.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'providers/app_state.dart';
import 'providers/theme_state.dart';

class StudyTwinApp extends StatelessWidget {
  const StudyTwinApp({super.key});
  @override
  Widget build(BuildContext context) => Consumer<ThemeState>(
    builder: (_, t, __) => MaterialApp(
      title: 'StudyTwin',
      debugShowCheckedModeBanner: false,
      theme: t.theme,
      home: const Gate(),
    ),
  );
}

class Gate extends StatelessWidget {
  const Gate({super.key});
  @override
  Widget build(BuildContext context) => Consumer<AppState>(
    builder: (context, s, _) =>
        s.signedIn ? const MainShell() : const AuthScreen(),
  );
}

class AuthScreen extends StatefulWidget {
  const AuthScreen({super.key});
  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  final _form = GlobalKey<FormState>();
  final name = TextEditingController(),
      email = TextEditingController(),
      password = TextEditingController(),
      confirm = TextEditingController();
  bool signup = false, obscure = true, busy = false;
  String course = 'BCA AIML';
  int semester = 5;
  String? error;
  @override
  void dispose() {
    name.dispose();
    email.dispose();
    password.dispose();
    confirm.dispose();
    super.dispose();
  }

  Future<void> submit() async {
    if (!_form.currentState!.validate()) return;
    if (signup && password.text != confirm.text) {
      setState(() => error = 'Passwords do not match.');
      return;
    }
    setState(() {
      busy = true;
      error = null;
    });
    try {
      await context.read<AppState>().authenticate(
        signup ? '/auth/register' : '/auth/login',
        signup
            ? {
                'name': name.text.trim(),
                'email': email.text.trim().toLowerCase(),
                'password': password.text,
                'course': course,
                'semester': semester,
              }
            : {
                'email': email.text.trim().toLowerCase(),
                'password': password.text,
              },
      );
    } catch (e) {
      setState(() => error = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = context.watch<ThemeState>();
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 460),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const SizedBox(height: 24),
                  Center(
                    child: Container(
                      width: 68,
                      height: 68,
                      decoration: BoxDecoration(
                        color: t.accent,
                        borderRadius: BorderRadius.circular(22),
                      ),
                      child: const Icon(
                        Icons.auto_awesome_rounded,
                        color: Colors.white,
                        size: 34,
                      ),
                    ),
                  ),
                  const SizedBox(height: 18),
                  Text(
                    'StudyTwin',
                    textAlign: TextAlign.center,
                    style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  Text(
                    'Your personal AI learning companion',
                    textAlign: TextAlign.center,
                    style: TextStyle(color: Theme.of(context).hintColor),
                  ),
                  const SizedBox(height: 30),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(22),
                      child: Form(
                        key: _form,
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            Text(
                              signup ? 'Create your account' : 'Welcome back',
                              style: Theme.of(context).textTheme.titleLarge
                                  ?.copyWith(fontWeight: FontWeight.bold),
                            ),
                            const SizedBox(height: 6),
                            Text(
                              signup
                                  ? 'Start building smarter study habits.'
                                  : 'Continue your learning journey.',
                              style: TextStyle(
                                color: Theme.of(context).hintColor,
                              ),
                            ),
                            const SizedBox(height: 22),
                            if (signup) ...[
                              TextFormField(
                                controller: name,
                                decoration: const InputDecoration(
                                  labelText: 'Full name',
                                  prefixIcon: Icon(Icons.person_outline),
                                ),
                                validator: (v) =>
                                    v == null || v.trim().length < 2
                                    ? 'Enter your full name'
                                    : null,
                              ),
                              const SizedBox(height: 14),
                            ],
                            TextFormField(
                              controller: email,
                              keyboardType: TextInputType.emailAddress,
                              decoration: const InputDecoration(
                                labelText: 'Email address',
                                prefixIcon: Icon(Icons.email_outlined),
                              ),
                              validator: (v) =>
                                  v == null ||
                                      !RegExp(
                                        r'^[^@\s]+@[^@\s]+\.[^@\s]+$',
                                      ).hasMatch(v.trim())
                                  ? 'Enter a valid email'
                                  : null,
                            ),
                            const SizedBox(height: 14),
                            if (signup) ...[
                              DropdownButtonFormField<String>(
                                value: course,
                                decoration: const InputDecoration(
                                  labelText: 'Course',
                                ),
                                items:
                                    ['BCA AIML', 'BCA', 'BTech', 'MCA', 'Other']
                                        .map(
                                          (x) => DropdownMenuItem(
                                            value: x,
                                            child: Text(x),
                                          ),
                                        )
                                        .toList(),
                                onChanged: (v) =>
                                    setState(() => course = v ?? course),
                              ),
                              const SizedBox(height: 14),
                              DropdownButtonFormField<int>(
                                value: semester,
                                decoration: const InputDecoration(
                                  labelText: 'Semester',
                                ),
                                items: List.generate(
                                  8,
                                  (i) => DropdownMenuItem(
                                    value: i + 1,
                                    child: Text('Semester ${i + 1}'),
                                  ),
                                ),
                                onChanged: (v) =>
                                    setState(() => semester = v ?? semester),
                              ),
                              const SizedBox(height: 14),
                            ],
                            TextFormField(
                              controller: password,
                              obscureText: obscure,
                              decoration: InputDecoration(
                                labelText: 'Password',
                                prefixIcon: const Icon(Icons.lock_outline),
                                suffixIcon: IconButton(
                                  onPressed: () =>
                                      setState(() => obscure = !obscure),
                                  icon: Icon(
                                    obscure
                                        ? Icons.visibility_outlined
                                        : Icons.visibility_off_outlined,
                                  ),
                                ),
                              ),
                              validator: (v) => v == null || v.length < 8
                                  ? 'Password must contain at least 8 characters'
                                  : null,
                            ),
                            if (signup) ...[
                              const SizedBox(height: 14),
                              TextFormField(
                                controller: confirm,
                                obscureText: true,
                                decoration: const InputDecoration(
                                  labelText: 'Confirm password',
                                  prefixIcon: Icon(Icons.lock_reset),
                                ),
                                validator: (v) => v == null || v.isEmpty
                                    ? 'Confirm your password'
                                    : null,
                              ),
                            ],
                            if (error != null) ...[
                              const SizedBox(height: 14),
                              Text(
                                error!,
                                style: const TextStyle(color: Colors.red),
                              ),
                            ],
                            const SizedBox(height: 22),
                            FilledButton(
                              onPressed: busy ? null : submit,
                              child: Padding(
                                padding: const EdgeInsets.all(4),
                                child: Text(
                                  busy
                                      ? 'Please wait...'
                                      : signup
                                      ? 'Create account'
                                      : 'Log in',
                                ),
                              ),
                            ),
                            const SizedBox(height: 12),
                            TextButton(
                              onPressed: busy
                                  ? null
                                  : () => setState(() {
                                      signup = !signup;
                                      error = null;
                                    }),
                              child: Text(
                                signup
                                    ? 'Already have an account? Log in'
                                    : 'New to StudyTwin? Create account',
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(height: 20),
                  Wrap(
                    alignment: WrapAlignment.center,
                    spacing: 8,
                    children: t.accents.keys
                        .map(
                          (x) => ChoiceChip(
                            label: Text(x),
                            selected: t.selected == x,
                            onSelected: (_) => t.setTheme(x),
                          ),
                        )
                        .toList(),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class MainShell extends StatefulWidget {
  const MainShell({super.key});
  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  int index = 0;
  final titles = [
    'Overview',
    'My Learning',
    'AI Studio',
    'Study Planner',
    'Profile',
  ];
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback(
      (_) => context.read<AppState>().refresh(),
    );
  }

  @override
  Widget build(BuildContext context) {
    final pages = [
      const DashboardScreen(),
      const LearningScreen(),
      const AIStudioScreen(),
      const PlannerScreen(),
      const ProfileScreen(),
    ];
    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            Container(
              width: 34,
              height: 34,
              decoration: BoxDecoration(
                color: context.watch<ThemeState>().accent,
                borderRadius: BorderRadius.circular(11),
              ),
              child: const Icon(
                Icons.auto_awesome,
                color: Colors.white,
                size: 19,
              ),
            ),
            const SizedBox(width: 10),
            Text(
              'StudyTwin',
              style: const TextStyle(fontWeight: FontWeight.w800),
            ),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Refresh data',
            onPressed: () => context.read<AppState>().refresh(),
            icon: const Icon(Icons.refresh_rounded),
          ),
          const SizedBox(width: 6),
        ],
      ),
      body: IndexedStack(index: index, children: pages),
      bottomNavigationBar: NavigationBar(
        selectedIndex: index,
        onDestinationSelected: (v) => setState(() => index = v),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.grid_view_rounded),
            label: 'Home',
          ),
          NavigationDestination(
            icon: Icon(Icons.menu_book_rounded),
            label: 'Learn',
          ),
          NavigationDestination(
            icon: Icon(Icons.auto_awesome),
            label: 'AI Studio',
          ),
          NavigationDestination(
            icon: Icon(Icons.calendar_month),
            label: 'Planner',
          ),
          NavigationDestination(
            icon: Icon(Icons.person_outline),
            label: 'Profile',
          ),
        ],
      ),
    );
  }
}

class PagePad extends StatelessWidget {
  final Widget child;
  const PagePad({super.key, required this.child});
  @override
  Widget build(BuildContext context) => SingleChildScrollView(
    padding: const EdgeInsets.fromLTRB(18, 8, 18, 28),
    child: child,
  );
}

class Heading extends StatelessWidget {
  final String title, subtitle;
  const Heading(this.title, this.subtitle, {super.key});
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(bottom: 18),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          title,
          style: Theme.of(
            context,
          ).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800),
        ),
        const SizedBox(height: 5),
        Text(
          subtitle,
          maxLines: 2,
          overflow: TextOverflow.ellipsis,
          style: TextStyle(color: Theme.of(context).hintColor),
        ),
      ],
    ),
  );
}

class MetricCard extends StatelessWidget {
  final String label, value;
  final IconData icon;
  const MetricCard(this.label, this.value, this.icon, {super.key});
  @override
  Widget build(BuildContext context) {
    final c = context.watch<ThemeState>().accent;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              padding: const EdgeInsets.all(9),
              decoration: BoxDecoration(
                color: c.withOpacity(.12),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(icon, color: c),
            ),
            const SizedBox(height: 13),
            Text(
              value,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: Theme.of(
                context,
              ).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800),
            ),
            Text(
              label,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                color: Theme.of(context).hintColor,
                fontSize: 12,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});
  @override
  Widget build(BuildContext context) {
    final s = context.watch<AppState>();
    final tasks = (s.data['tasks'] as List);
    final done = tasks.where((e) => e['completed'] == true).length;
    final name = (s.user?['name'] ?? 'Learner').toString().split(' ').first;
    return PagePad(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Heading(
            'Good ${DateTime.now().hour < 12
                ? 'morning'
                : DateTime.now().hour < 17
                ? 'afternoon'
                : 'evening'}, $name 👋',
            'Here is your learning progress at a glance.',
          ),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: [
                  context.watch<ThemeState>().accent,
                  context.watch<ThemeState>().accent.withOpacity(.72),
                ],
              ),
              borderRadius: BorderRadius.circular(24),
            ),
            child: const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Icon(Icons.auto_awesome, color: Colors.white, size: 28),
                SizedBox(height: 12),
                Text(
                  'Your learning journey, your pace.',
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    color: Colors.white,
                    fontWeight: FontWeight.w800,
                    fontSize: 20,
                  ),
                ),
                SizedBox(height: 5),
                Text(
                  'Small consistent steps lead to meaningful progress.',
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(color: Colors.white70),
                ),
              ],
            ),
          ),
          const SizedBox(height: 18),
          GridView.count(
            crossAxisCount: 2,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            crossAxisSpacing: 10,
            mainAxisSpacing: 10,
            childAspectRatio: 1.0,
            children: [
              MetricCard(
                'Subjects',
                '${(s.data['subjects'] as List).length}',
                Icons.menu_book_outlined,
              ),
              MetricCard(
                'Study notes',
                '${(s.data['notes'] as List).length}',
                Icons.description_outlined,
              ),
              MetricCard(
                'Tasks completed',
                '$done/${tasks.length}',
                Icons.task_alt,
              ),
              MetricCard(
                'Quiz attempts',
                '${(s.data['quizzes'] as List).length}',
                Icons.quiz_outlined,
              ),
            ],
          ),
          const SizedBox(height: 18),
          SectionTitle('Upcoming study tasks'),
          if (tasks.isEmpty)
            const EmptyCard(
              'No study tasks yet',
              'Add your first task in Study Planner.',
            )
          else
            ...tasks
                .take(4)
                .map((x) => TaskTile(item: Map<String, dynamic>.from(x))),
          const SizedBox(height: 12),
          SectionTitle('Quick access'),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              ActionChip(
                avatar: const Icon(Icons.auto_awesome, size: 17),
                label: const Text('AI Studio'),
                onPressed: () => ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    content: Text('Open AI Studio from the bottom navigation.'),
                  ),
                ),
              ),
              ActionChip(
                avatar: const Icon(Icons.menu_book, size: 17),
                label: const Text('My subjects'),
                onPressed: () => ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    content: Text(
                      'Open My Learning from the bottom navigation.',
                    ),
                  ),
                ),
              ),
            ],
          ),
          if (s.error != null)
            Padding(
              padding: const EdgeInsets.only(top: 12),
              child: Text(s.error!, style: const TextStyle(color: Colors.red)),
            ),
        ],
      ),
    );
  }
}

class SectionTitle extends StatelessWidget {
  final String title;
  const SectionTitle(this.title, {super.key});
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(bottom: 10, top: 4),
    child: Text(
      title,
      style: Theme.of(
        context,
      ).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800),
    ),
  );
}

class EmptyCard extends StatelessWidget {
  final String title, subtitle;
  const EmptyCard(this.title, this.subtitle, {super.key});
  @override
  Widget build(BuildContext context) => Card(
    child: Padding(
      padding: const EdgeInsets.all(20),
      child: Column(
        children: [
          Icon(
            Icons.inbox_outlined,
            size: 30,
            color: Theme.of(context).hintColor,
          ),
          const SizedBox(height: 8),
          Text(title, style: const TextStyle(fontWeight: FontWeight.bold)),
          Text(
            subtitle,
            textAlign: TextAlign.center,
            style: TextStyle(color: Theme.of(context).hintColor),
          ),
        ],
      ),
    ),
  );
}

class TaskTile extends StatelessWidget {
  final Map<String, dynamic> item;
  const TaskTile({super.key, required this.item});
  @override
  Widget build(BuildContext context) => Card(
    child: ListTile(
      leading: Checkbox(
        value: item['completed'] == true,
        onChanged: (_) => context.read<AppState>().toggleTask(item),
      ),
      title: Text(
        item['title']?.toString() ?? 'Study task',
        maxLines: 2,
        overflow: TextOverflow.ellipsis,
        style: TextStyle(
          decoration: item['completed'] == true
              ? TextDecoration.lineThrough
              : null,
          fontWeight: FontWeight.w600,
        ),
      ),
      subtitle: Text(
        item['dueDate'] == null
            ? 'No due date'
            : 'Due ${DateFormat.yMMMd().format(DateTime.parse(item['dueDate']).toLocal())}',
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
      ),
      trailing: Icon(
        item['completed'] == true ? Icons.check_circle : Icons.schedule,
        color: context.watch<ThemeState>().accent,
      ),
    ),
  );
}

class LearningScreen extends StatefulWidget {
  const LearningScreen({super.key});
  @override
  State<LearningScreen> createState() => _LearningScreenState();
}

class _LearningScreenState extends State<LearningScreen> {
  int tab = 0;
  final subject = TextEditingController();
  final noteTitle = TextEditingController();
  final noteBody = TextEditingController();

  @override
  void dispose() {
    subject.dispose();
    noteTitle.dispose();
    noteBody.dispose();
    super.dispose();
  }

  Future<void> addSubject() async {
    if (subject.text.trim().length < 2) return;
    try {
      await context.read<AppState>().create('/learning/subjects', {
        'name': subject.text.trim(),
      });
      subject.clear();
      if (mounted)
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(const SnackBar(content: Text('Subject added.')));
    } catch (e) {
      _err(context, e);
    }
  }

  Future<void> addNote() async {
    if (noteTitle.text.trim().isEmpty || noteBody.text.trim().isEmpty) return;
    try {
      await context.read<AppState>().create('/learning/notes', {
        'title': noteTitle.text.trim(),
        'content': noteBody.text.trim(),
      });
      noteTitle.clear();
      noteBody.clear();
      if (mounted)
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(const SnackBar(content: Text('Note saved.')));
    } catch (e) {
      _err(context, e);
    }
  }

  @override
  Widget build(BuildContext context) {
    final s = context.watch<AppState>();
    final tabs = ['Subjects', 'Notes', 'Quizzes', 'Analytics'];
    final List<Widget> content = [];

    if (tab == 0) {
      content.add(
        Row(
          children: [
            Expanded(
              child: TextField(
                controller: subject,
                decoration: const InputDecoration(
                  hintText: 'Add a subject',
                  prefixIcon: Icon(Icons.menu_book),
                ),
              ),
            ),
            const SizedBox(width: 8),
            FilledButton(onPressed: addSubject, child: const Icon(Icons.add)),
          ],
        ),
      );
      content.add(const SizedBox(height: 12));
      final items = s.data['subjects'] as List;
      if (items.isEmpty) {
        content.add(
          const EmptyCard('No subjects added', 'Add your first subject above.'),
        );
      } else {
        content.addAll(
          items.map(
            (x) => Card(
              child: ListTile(
                leading: const Icon(Icons.book_outlined),
                title: Text(
                  (x['name'] ?? x['title'] ?? 'Subject').toString(),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                trailing: IconButton(
                  icon: const Icon(Icons.delete_outline),
                  onPressed: () =>
                      _confirmDelete(context, 'subjects', x['_id'].toString()),
                ),
              ),
            ),
          ),
        );
      }
    } else if (tab == 1) {
      content.addAll([
        TextField(
          controller: noteTitle,
          decoration: const InputDecoration(labelText: 'Note title'),
        ),
        const SizedBox(height: 10),
        TextField(
          controller: noteBody,
          minLines: 4,
          maxLines: 8,
          decoration: const InputDecoration(
            labelText: 'Write your study notes',
            alignLabelWithHint: true,
          ),
        ),
        const SizedBox(height: 10),
        Align(
          alignment: Alignment.centerRight,
          child: FilledButton.icon(
            onPressed: addNote,
            icon: const Icon(Icons.save_outlined),
            label: const Text('Save note'),
          ),
        ),
        const SizedBox(height: 12),
      ]);
      final notes = s.data['notes'] as List;
      if (notes.isEmpty) {
        content.add(
          const EmptyCard('No notes yet', 'Create and save your study notes.'),
        );
      } else {
        content.addAll(
          notes.map(
            (x) => Card(
              child: ExpansionTile(
                leading: const Icon(Icons.description_outlined),
                title: Text(
                  (x['title'] ?? 'Untitled note').toString(),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                subtitle: Text(
                  (x['content'] ?? '').toString(),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                children: [
                  Padding(
                    padding: const EdgeInsets.all(16),
                    child: MarkdownBody(
                      data: (x['content'] ?? '').toString(),
                      selectable: true,
                    ),
                  ),
                  TextButton.icon(
                    onPressed: () =>
                        _confirmDelete(context, 'notes', x['_id'].toString()),
                    icon: const Icon(Icons.delete_outline),
                    label: const Text('Delete note'),
                  ),
                ],
              ),
            ),
          ),
        );
      }
    } else if (tab == 2) {
      final quizzes = s.data['quizzes'] as List;
      if (quizzes.isEmpty) {
        content.add(
          const EmptyCard(
            'No quiz attempts yet',
            'Generate and complete an AI quiz in AI Studio.',
          ),
        );
      } else {
        content.addAll(
          quizzes.map(
            (q) => Card(
              child: ListTile(
                leading: const Icon(Icons.quiz_outlined),
                title: Text(
                  (q['title'] ?? 'Practice quiz').toString(),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                subtitle: Text('${q['score']}/${q['total']} correct'),
                trailing: Text(
                  '${((num.tryParse('${q['score']}') ?? 0) / (num.tryParse('${q['total']}') ?? 1) * 100).round()}%',
                ),
              ),
            ),
          ),
        );
      }
    } else {
      final subjects = s.data['subjects'] as List;
      final notes = s.data['notes'] as List;
      final quizzes = s.data['quizzes'] as List;
      content.addAll([
        GridView.count(
          crossAxisCount: 2,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          crossAxisSpacing: 8,
          mainAxisSpacing: 8,
          childAspectRatio: 1.0,
          children: [
            MetricCard('Subjects', '${subjects.length}', Icons.menu_book),
            MetricCard('Notes', '${notes.length}', Icons.notes),
            MetricCard(
              'Tasks done',
              '${s.data['stats']['completedTasks'] ?? 0}/${s.data['stats']['totalTasks'] ?? 0}',
              Icons.task_alt,
            ),
            MetricCard('Quiz attempts', '${quizzes.length}', Icons.quiz),
          ],
        ),
        const SizedBox(height: 14),
        const Text(
          'Recent quiz attempts',
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
        ...quizzes
            .take(10)
            .map(
              (q) => ListTile(
                dense: true,
                title: Text(
                  (q['title'] ?? 'Quiz').toString(),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                subtitle: Text('${q['score']}/${q['total']}'),
              ),
            ),
        const Text(
          'Study-hour and streak tracking are not available from the current backend, so they are not estimated here.',
          style: TextStyle(fontSize: 12),
        ),
      ]);
    }

    return Padding(
      padding: const EdgeInsets.fromLTRB(18, 8, 18, 0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Heading(
            'My Learning',
            'Your saved subjects, notes and academic activity.',
          ),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: List.generate(
                tabs.length,
                (i) => Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: Text(tabs[i]),
                    selected: tab == i,
                    onSelected: (_) => setState(() => tab = i),
                  ),
                ),
              ),
            ),
          ),
          const SizedBox(height: 16),
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.only(bottom: 28),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: content,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

Future<void> _confirmDelete(
  BuildContext context,
  String kind,
  String id,
) async {
  final ok = await showDialog<bool>(
    context: context,
    builder: (c) => AlertDialog(
      title: const Text('Delete item?'),
      content: const Text('This action cannot be undone.'),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(c, false),
          child: const Text('Cancel'),
        ),
        FilledButton(
          onPressed: () => Navigator.pop(c, true),
          child: const Text('Delete'),
        ),
      ],
    ),
  );
  if (ok == true) {
    try {
      await context.read<AppState>().remove(kind, id);
    } catch (e) {
      _err(context, e);
    }
  }
}

void _err(BuildContext context, Object e) {
  ScaffoldMessenger.of(context).showSnackBar(
    SnackBar(
      content: Text(e.toString().replaceFirst('Exception: ', '')),
      backgroundColor: Colors.red.shade700,
    ),
  );
}

class PlannerScreen extends StatefulWidget {
  const PlannerScreen({super.key});
  @override
  State<PlannerScreen> createState() => _PlannerScreenState();
}

class _PlannerScreenState extends State<PlannerScreen> {
  final title = TextEditingController();
  DateTime? date;
  @override
  void dispose() {
    title.dispose();
    super.dispose();
  }

  Future<void> add() async {
    if (title.text.trim().isEmpty) return;
    try {
      await context.read<AppState>().create('/learning/tasks', {
        'title': title.text.trim(),
        'dueDate': date?.toIso8601String(),
      });
      title.clear();
      setState(() => date = null);
    } catch (e) {
      _err(context, e);
    }
  }

  @override
  Widget build(BuildContext context) {
    final tasks = List<Map<String, dynamic>>.from(
      context.watch<AppState>().data['tasks'],
    );
    tasks.sort((a, b) {
      if (a['completed'] == true && b['completed'] != true) return 1;
      if (b['completed'] == true && a['completed'] != true) return -1;
      return 0;
    });
    return PagePad(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Heading(
            'Study Planner',
            'Organize your daily study tasks and stay consistent.',
          ),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  TextField(
                    controller: title,
                    decoration: const InputDecoration(
                      labelText: 'What do you need to study?',
                      prefixIcon: Icon(Icons.edit_note),
                    ),
                  ),
                  const SizedBox(height: 10),
                  OutlinedButton.icon(
                    onPressed: () async {
                      final d = await showDatePicker(
                        context: context,
                        initialDate: date ?? DateTime.now(),
                        firstDate: DateTime.now().subtract(
                          const Duration(days: 365),
                        ),
                        lastDate: DateTime.now().add(
                          const Duration(days: 3650),
                        ),
                      );
                      if (d != null) setState(() => date = d);
                    },
                    icon: const Icon(Icons.calendar_today),
                    label: Text(
                      date == null
                          ? 'Choose due date'
                          : DateFormat.yMMMd().format(date!),
                    ),
                  ),
                  const SizedBox(height: 10),
                  FilledButton.icon(
                    onPressed: add,
                    icon: const Icon(Icons.add),
                    label: const Text('Add study task'),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          SectionTitle(
            '${tasks.where((x) => x['completed'] != true).length} tasks remaining',
          ),
          if (tasks.isEmpty)
            const EmptyCard(
              'Your planner is clear',
              'Add a task to get started.',
            )
          else
            ...tasks.map((x) => TaskTile(item: x)),
        ],
      ),
    );
  }
}

class AIStudioScreen extends StatefulWidget {
  const AIStudioScreen({super.key});
  @override
  State<AIStudioScreen> createState() => _AIStudioScreenState();
}

class _AIStudioScreenState extends State<AIStudioScreen> {
  String tool = 'planner';
  bool busy = false;
  Map<String, dynamic>? result;
  String? error;
  final examDate = TextEditingController(),
      weak = TextEditingController(),
      subject = TextEditingController(),
      topic = TextEditingController(),
      noteTitle = TextEditingController(),
      material = TextEditingController(),
      examSubject = TextEditingController(),
      syllabus = TextEditingController();
  int hours = 3, count = 5;
  String difficulty = 'medium', action = 'summarize';
  final answers = <int, int>{};
  int? score;
  bool saved = false;
  @override
  void dispose() {
    for (final c in [
      examDate,
      weak,
      subject,
      topic,
      noteTitle,
      material,
      examSubject,
      syllabus,
    ]) {
      c.dispose();
    }
    super.dispose();
  }

  final tools = [
    (
      'planner',
      'Study Planner',
      Icons.calendar_month,
      'Personalized timetable',
    ),
    ('quiz', 'Quiz Generator', Icons.quiz, 'Topic-wise practice'),
    (
      'notes',
      'Notes Assistant',
      Icons.auto_stories,
      'Summaries and flashcards',
    ),
    ('twin', 'Learning Twin', Icons.psychology, 'Strengths and weaknesses'),
    ('exam', 'Exam Preparation', Icons.flag, 'Exam roadmap'),
    ('performance', 'Performance Analyst', Icons.insights, 'Learning progress'),
    (
      'chat',
      'AI Study Assistant',
      Icons.chat_bubble_outline,
      'Ask study questions',
    ),
  ];
  Future<void> run(String endpoint, Map<String, dynamic> body) async {
    setState(() {
      busy = true;
      error = null;
      result = null;
      score = null;
      saved = false;
      answers.clear();
    });
    try {
      final r = await context.read<AppState>().ai(endpoint, body);
      if (mounted) setState(() => result = r);
    } catch (e) {
      if (mounted)
        setState(() => error = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  List<Map<String, dynamic>> get subjects => List<Map<String, dynamic>>.from(
    context.read<AppState>().data['subjects'],
  );
  Future<void> generate() async {
    final s = context.read<AppState>();
    switch (tool) {
      case 'planner':
        if (examDate.text.isEmpty) {
          setState(() => error = 'Select your exam date.');
          return;
        }
        await run('planner', {
          'examDate': examDate.text,
          'dailyHours': hours,
          'startDate': DateFormat('yyyy-MM-dd').format(DateTime.now()),
          'subjects': subjects.map((x) => x['name']).toList(),
          'tasks': s.data['tasks'],
          'weakSubjects': weak.text
              .split(',')
              .map((x) => x.trim())
              .where((x) => x.isNotEmpty)
              .toList(),
          'priorities': [],
        });
        break;
      case 'quiz':
        if (subject.text.trim().isEmpty || topic.text.trim().isEmpty) {
          setState(() => error = 'Enter both subject and topic.');
          return;
        }
        await run('quiz', {
          'subject': subject.text.trim(),
          'topic': topic.text.trim(),
          'difficulty': difficulty,
          'questionCount': count,
        });
        break;
      case 'notes':
        if (material.text.trim().isEmpty) {
          setState(() => error = 'Paste your study material.');
          return;
        }
        await run('notes', {
          'action': action,
          'title': noteTitle.text.trim(),
          'content': material.text.trim(),
        });
        break;
      case 'twin':
        await run('twin', {
          'subjects': s.data['subjects'],
          'notes': (s.data['notes'] as List)
              .map(
                (n) => {
                  'title': n['title'],
                  'content': (n['content'] ?? '').toString().substring(
                    0,
                    ((n['content'] ?? '').toString().length)
                        .clamp(0, 1000)
                        .toInt(),
                  ),
                },
              )
              .toList(),
          'tasks': s.data['tasks'],
          'quizzes': s.data['quizzes'],
          'stats': s.data['stats'],
        });
        break;
      case 'exam':
        if (examSubject.text.trim().isEmpty ||
            examDate.text.isEmpty ||
            syllabus.text.trim().isEmpty) {
          setState(() => error = 'Enter subject, exam date and syllabus.');
          return;
        }
        await run('exam-plan', {
          'subject': examSubject.text.trim(),
          'examDate': examDate.text,
          'syllabus': syllabus.text.trim(),
          'dailyHours': hours,
        });
        break;
      case 'performance':
        await run('performance', {
          'subjects': s.data['subjects'],
          'tasks': s.data['tasks'],
          'quizzes': s.data['quizzes'],
          'stats': s.data['stats'],
        });
        break;
      case 'chat':
        if (material.text.trim().isEmpty) {
          setState(
            () => error = 'Enter your study question in the message box.',
          );
          return;
        }
        await run('chat', {
          'message': material.text.trim(),
          'subjects': s.data['subjects'],
          'tasks': s.data['tasks'],
        });
        break;
    }
  }

  Future<void> saveResult() async {
    if (result == null) return;
    final content =
        result!['result'] ??
        result!['answer'] ??
        jsonEncode(
          result!['plan'] ??
              result!['insights'] ??
              result!['analysis'] ??
              result,
        );
    try {
      await context.read<AppState>().create('/learning/notes', {
        'title':
            'AI ${tools.firstWhere((x) => x.$1 == tool).$2} - ${DateFormat.yMMMd().format(DateTime.now())}',
        'content': content.toString(),
      });
      setState(() => saved = true);
    } catch (e) {
      _err(context, e);
    }
  }

  Future<void> submitQuiz() async {
    final qs = List<Map<String, dynamic>>.from(
      result?['quiz']?['questions'] ?? [],
    );
    final got = qs
        .asMap()
        .entries
        .where(
          (e) => answers[e.key] == (e.value['correctAnswer'] as num).toInt(),
        )
        .length;
    setState(() => score = got);
    try {
      await context.read<AppState>().saveQuiz(
        result?['quiz']?['title'] ?? 'AI Generated Quiz',
        got,
        qs.length,
      );
      setState(() => saved = true);
    } catch (e) {
      _err(context, e);
    }
  }

  Widget field(
    String label,
    TextEditingController c, {
    int lines = 1,
    String? hint,
  }) => Padding(
    padding: const EdgeInsets.only(bottom: 12),
    child: TextField(
      controller: c,
      minLines: lines,
      maxLines: lines == 1 ? 1 : lines,
      decoration: InputDecoration(
        labelText: label,
        hintText: hint,
        alignLabelWithHint: lines > 1,
      ),
    ),
  );
  Widget form() {
    switch (tool) {
      case 'planner':
        return Column(
          children: [
            field('Exam date (YYYY-MM-DD)', examDate, hint: '2026-12-20'),
            field(
              'Weak subjects (comma separated)',
              weak,
              hint: 'Python, DBMS',
            ),
            _hours(),
            FilledButton(
              onPressed: busy ? null : generate,
              child: const Text('Generate my study plan'),
            ),
          ],
        );
      case 'quiz':
        return Column(
          children: [
            field('Subject', subject, hint: 'Artificial Intelligence'),
            field('Topic', topic, hint: 'Search algorithms'),
            DropdownButtonFormField<String>(
              value: difficulty,
              decoration: const InputDecoration(labelText: 'Difficulty'),
              items: ['easy', 'medium', 'hard']
                  .map(
                    (x) => DropdownMenuItem(
                      value: x,
                      child: Text(x.toUpperCase()),
                    ),
                  )
                  .toList(),
              onChanged: (v) => setState(() => difficulty = v ?? 'medium'),
            ),
            const SizedBox(height: 12),
            DropdownButtonFormField<int>(
              value: count,
              decoration: const InputDecoration(
                labelText: 'Number of questions',
              ),
              items: [5, 10, 15, 20]
                  .map(
                    (x) =>
                        DropdownMenuItem(value: x, child: Text('$x questions')),
                  )
                  .toList(),
              onChanged: (v) => setState(() => count = v ?? 5),
            ),
            const SizedBox(height: 14),
            FilledButton(
              onPressed: busy ? null : generate,
              child: const Text('Generate quiz'),
            ),
          ],
        );
      case 'notes':
        return Column(
          children: [
            field('Title (optional)', noteTitle),
            DropdownButtonFormField<String>(
              value: action,
              decoration: const InputDecoration(labelText: 'AI action'),
              items:
                  {
                        'summarize': 'Summarize notes',
                        'keypoints': 'Extract key points',
                        'flashcards': 'Create flashcards',
                        'questions': 'Generate exam questions',
                        'revision': 'Create revision notes',
                      }.entries
                      .map(
                        (x) => DropdownMenuItem(
                          value: x.key,
                          child: Text(x.value),
                        ),
                      )
                      .toList(),
              onChanged: (v) => setState(() => action = v ?? 'summarize'),
            ),
            const SizedBox(height: 12),
            field(
              'Study material',
              material,
              lines: 7,
              hint: 'Paste your notes or chapter here',
            ),
            FilledButton(
              onPressed: busy ? null : generate,
              child: const Text('Generate'),
            ),
          ],
        );
      case 'exam':
        return Column(
          children: [
            field('Subject', examSubject),
            field('Exam date (YYYY-MM-DD)', examDate),
            _hours(),
            field('Syllabus / topics', syllabus, lines: 7),
            FilledButton(
              onPressed: busy ? null : generate,
              child: const Text('Create exam roadmap'),
            ),
          ],
        );
      case 'chat':
        return Column(
          children: [
            field(
              'Ask StudyTwin',
              material,
              lines: 4,
              hint: 'Explain a concept, solve a numerical or help me revise...',
            ),
            FilledButton(
              onPressed: busy ? null : generate,
              child: const Text('Send question'),
            ),
          ],
        );
      case 'twin':
      case 'performance':
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              tool == 'twin'
                  ? 'Analyze saved subjects, notes, tasks and quiz history to understand your learning pattern.'
                  : 'Generate an AI report using your saved tasks and quiz history.',
            ),
            const SizedBox(height: 14),
            FilledButton(
              onPressed: busy ? null : generate,
              child: Text(
                tool == 'twin' ? 'Analyze my learning' : 'Analyze performance',
              ),
            ),
          ],
        );
    }
    return const SizedBox();
  }

  Widget _hours() => Padding(
    padding: const EdgeInsets.only(bottom: 14),
    child: DropdownButtonFormField<int>(
      value: hours,
      decoration: const InputDecoration(labelText: 'Daily study hours'),
      items: List.generate(
        12,
        (i) => DropdownMenuItem(value: i + 1, child: Text('${i + 1} hours')),
      ),
      onChanged: (v) => setState(() => hours = v ?? 3),
    ),
  );
  String prettyResult() {
    if (result == null) return '';
    final v =
        result!['plan'] ??
        result!['insights'] ??
        result!['analysis'] ??
        result!['result'] ??
        result!['answer'] ??
        result!['answer'] ??
        result;
    return v is String ? v : const JsonEncoder.withIndent('  ').convert(v);
  }

  @override
  Widget build(BuildContext context) {
    return PagePad(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Heading(
            'AI Studio',
            'Personalized tools to plan, practice, revise and improve.',
          ),
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: tools.length,
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              crossAxisSpacing: 9,
              mainAxisSpacing: 9,
              childAspectRatio: 1.45,
            ),
            itemBuilder: (c, i) {
              final x = tools[i];
              final active = tool == x.$1;
              return InkWell(
                onTap: () => setState(() {
                  tool = x.$1;
                  result = null;
                  error = null;
                  score = null;
                  saved = false;
                }),
                borderRadius: BorderRadius.circular(20),
                child: Card(
                  color: active
                      ? context.watch<ThemeState>().accent.withOpacity(.13)
                      : null,
                  child: Padding(
                    padding: const EdgeInsets.all(13),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(x.$3, color: context.watch<ThemeState>().accent),
                        const SizedBox(height: 8),
                        Text(
                          x.$2,
                          style: const TextStyle(fontWeight: FontWeight.bold),
                        ),
                        Text(
                          x.$4,
                          style: TextStyle(
                            fontSize: 11,
                            color: Theme.of(context).hintColor,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              );
            },
          ),
          const SizedBox(height: 16),
          if (tool == 'chat')
            ChatAssistantPanel()
          else
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      tools.firstWhere((x) => x.$1 == tool).$2,
                      style: Theme.of(context).textTheme.titleLarge?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 16),
                    form(),
                    if (busy) ...[
                      const SizedBox(height: 12),
                      const Center(child: CircularProgressIndicator()),
                      const Text(
                        'StudyTwin AI is preparing your result...',
                        textAlign: TextAlign.center,
                      ),
                    ],
                    if (error != null)
                      Padding(
                        padding: const EdgeInsets.only(top: 12),
                        child: Text(
                          error!,
                          style: const TextStyle(color: Colors.red),
                        ),
                      ),
                  ],
                ),
              ),
            ),
          if (result != null && tool == 'quiz') _quizResult(),
          if (result != null && tool != 'quiz')
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            'Your AI result',
                            style: Theme.of(context).textTheme.titleLarge
                                ?.copyWith(fontWeight: FontWeight.bold),
                          ),
                        ),
                        TextButton.icon(
                          onPressed: saved ? null : saveResult,
                          icon: Icon(
                            saved ? Icons.check : Icons.bookmark_add_outlined,
                          ),
                          label: Text(saved ? 'Saved' : 'Save as note'),
                        ),
                      ],
                    ),
                    const Divider(),
                    MarkdownBody(data: prettyResult(), selectable: true),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _quizResult() {
    final qs = List<Map<String, dynamic>>.from(
      result?['quiz']?['questions'] ?? [],
    );
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              result?['quiz']?['title'] ?? 'Practice quiz',
              style: Theme.of(
                context,
              ).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.bold),
            ),
            Text(
              '${result?['quiz']?['subject'] ?? ''} · ${result?['quiz']?['topic'] ?? ''}',
            ),
            const SizedBox(height: 12),
            ...qs.asMap().entries.map((entry) {
              final i = entry.key,
                  q = entry.value,
                  options = List<String>.from(q['options'] ?? []);
              return Padding(
                padding: const EdgeInsets.only(bottom: 18),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      '${i + 1}. ${q['question']}',
                      style: const TextStyle(fontWeight: FontWeight.w700),
                    ),
                    ...options.asMap().entries.map(
                      (o) => RadioListTile<int>(
                        contentPadding: EdgeInsets.zero,
                        dense: true,
                        value: o.key,
                        groupValue: answers[i],
                        onChanged: score == null
                            ? (v) => setState(() => answers[i] = v!)
                            : null,
                        title: Text(o.value),
                      ),
                    ),
                    if (score != null)
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: Colors.green.withOpacity(.08),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Text(
                          '${answers[i] == q['correctAnswer'] ? 'Correct' : 'Correct answer: ${options[(q['correctAnswer'] as num).toInt()]}'}\n${q['explanation'] ?? ''}',
                        ),
                      ),
                  ],
                ),
              );
            }),
            if (score == null)
              FilledButton(
                onPressed: answers.length == qs.length ? submitQuiz : null,
                child: const Text('Submit answers'),
              )
            else
              Text(
                'Your score: $score/${qs.length}  ${saved ? '· Result saved' : ''}',
                style: Theme.of(
                  context,
                ).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.bold),
              ),
          ],
        ),
      ),
    );
  }
}

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});
  @override
  Widget build(BuildContext context) {
    final s = context.watch<AppState>();
    final t = context.watch<ThemeState>();
    final u = s.user ?? {};
    return PagePad(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Heading(
            'My Profile',
            'Manage your account and app appearance.',
          ),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                children: [
                  CircleAvatar(
                    radius: 36,
                    backgroundColor: t.accent,
                    child: Text(
                      (u['name'] ?? 'S')
                          .toString()
                          .substring(0, 1)
                          .toUpperCase(),
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 28,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    u['name'] ?? 'Student',
                    style: Theme.of(context).textTheme.titleLarge?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  Text(
                    u['email'] ?? '',
                    style: TextStyle(color: Theme.of(context).hintColor),
                  ),
                  const Divider(height: 28),
                  _profileRow(context, 'Course', u['course'] ?? 'Not provided'),
                  _profileRow(
                    context,
                    'Semester',
                    '${u['semester'] ?? 'Not provided'}',
                  ),
                  _profileRow(context, 'Account role', u['role'] ?? 'student'),
                ],
              ),
            ),
          ),
          const SizedBox(height: 18),
          SectionTitle('Personalize your StudyTwin'),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Choose your theme',
                    style: TextStyle(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 12),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: t.accents.entries
                        .map(
                          (e) => ChoiceChip(
                            avatar: CircleAvatar(
                              backgroundColor: e.value,
                              radius: 7,
                            ),
                            label: Text(e.key),
                            selected: t.selected == e.key,
                            onSelected: (_) => t.setTheme(e.key),
                          ),
                        )
                        .toList(),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 18),
          Card(
            child: Column(
              children: [
                const ListTile(
                  leading: Icon(Icons.security_outlined),
                  title: Text('Secure account'),
                  subtitle: Text(
                    'Your Gemini API key stays on the StudyTwin server.',
                  ),
                ),
                const Divider(height: 1),
                const ListTile(
                  leading: Icon(Icons.cloud_done_outlined),
                  title: Text('Shared learning data'),
                  subtitle: Text(
                    'Your website and mobile app use the same StudyTwin account and database.',
                  ),
                ),
                const Divider(height: 1),
                const ListTile(
                  leading: Icon(Icons.info_outline),
                  title: Text('StudyTwin mobile'),
                  subtitle: Text('Version 1.0.0'),
                ),
              ],
            ),
          ),
          const SizedBox(height: 18),
          SizedBox(
            width: double.infinity,
            child: OutlinedButton.icon(
              style: OutlinedButton.styleFrom(foregroundColor: Colors.red),
              onPressed: () => _logout(context),
              icon: const Icon(Icons.logout),
              label: const Text('Log out'),
            ),
          ),
        ],
      ),
    );
  }
}

Widget _profileRow(BuildContext context, String label, String value) => Padding(
  padding: const EdgeInsets.symmetric(vertical: 7),
  child: Row(
    children: [
      Expanded(
        child: Text(
          label,
          style: TextStyle(color: Theme.of(context).hintColor),
        ),
      ),
      Text(value, style: const TextStyle(fontWeight: FontWeight.w600)),
    ],
  ),
);
Future<void> _logout(BuildContext context) async {
  final ok = await showDialog<bool>(
    context: context,
    builder: (c) => AlertDialog(
      title: const Text('Log out?'),
      content: const Text(
        'You can log back in with your existing StudyTwin account.',
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(c, false),
          child: const Text('Cancel'),
        ),
        FilledButton(
          onPressed: () => Navigator.pop(c, true),
          child: const Text('Log out'),
        ),
      ],
    ),
  );
  if (ok == true) await context.read<AppState>().logout();
}

class ChatAssistantPanel extends StatefulWidget {
  const ChatAssistantPanel({super.key});
  @override
  State<ChatAssistantPanel> createState() => _ChatAssistantPanelState();
}

class _ChatAssistantPanelState extends State<ChatAssistantPanel> {
  final input = TextEditingController();
  List<Map<String, dynamic>> sessions = [];
  int active = 0;
  bool busy = false;
  String? error;
  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    input.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final p = await SharedPreferences.getInstance();
    try {
      final raw = jsonDecode(p.getString('st_chat_sessions') ?? '[]');
      if (raw is List) {
        sessions = raw.map((e) => Map<String, dynamic>.from(e)).toList();
      }
    } catch (_) {}
    if (sessions.isEmpty) {
      sessions = [_newSession()];
    }
    active = 0;
    if (mounted) setState(() {});
  }

  Map<String, dynamic> _newSession() => {
    'id': DateTime.now().microsecondsSinceEpoch.toString(),
    'title': 'New conversation',
    'messages': [
      {
        'role': 'assistant',
        'content':
            'Hi! I am your StudyTwin study assistant. Ask me to explain a concept, solve a numerical or help you revise.',
      },
    ],
  };
  Future<void> _persist() async {
    final p = await SharedPreferences.getInstance();
    await p.setString('st_chat_sessions', jsonEncode(sessions));
  }

  Future<void> _newChat() async {
    setState(() => sessions.insert(0, _newSession()));
    active = 0;
    await _persist();
  }

  Future<void> _send() async {
    final question = input.text.trim();
    if (question.isEmpty || busy) return;
    input.clear();
    final session = sessions[active];
    final msgs = List<Map<String, dynamic>>.from(session['messages']);
    msgs.add({'role': 'user', 'content': question});
    setState(
      () => {
        busy = true,
        error = null,
        session['messages'] = msgs,
        session['title'] = msgs.length == 2
            ? (question.length > 32
                  ? '${question.substring(0, 32)}…'
                  : question)
            : session['title'],
      },
    );
    await _persist();
    try {
      final s = context.read<AppState>();
      final response = await s.api.post('/ai/chat', {
        'message': question,
        'subjects': s.data['subjects'],
        'tasks': s.data['tasks'],
      }, token: s.token);
      msgs.add({
        'role': 'assistant',
        'content': response['answer']?.toString() ?? 'No answer received.',
      });
      setState(() => session['messages'] = msgs);
      await _persist();
    } catch (e) {
      setState(() => error = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final messages = List<Map<String, dynamic>>.from(
      sessions.isEmpty ? [] : sessions[active]['messages'],
    );
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              children: [
                const Expanded(
                  child: Text(
                    'My Conversations',
                    style: TextStyle(fontWeight: FontWeight.bold),
                  ),
                ),
                IconButton(
                  onPressed: busy ? null : _newChat,
                  icon: const Icon(Icons.add_comment_outlined),
                  tooltip: 'New chat',
                ),
              ],
            ),
            if (sessions.length > 1)
              SizedBox(
                height: 42,
                child: ListView(
                  scrollDirection: Axis.horizontal,
                  children: List.generate(
                    sessions.length,
                    (i) => Padding(
                      padding: const EdgeInsets.only(right: 6),
                      child: ChoiceChip(
                        label: Text(
                          sessions[i]['title'] ?? 'Chat',
                          overflow: TextOverflow.ellipsis,
                        ),
                        selected: active == i,
                        onSelected: busy
                            ? null
                            : (_) => setState(() => active = i),
                      ),
                    ),
                  ),
                ),
              ),
            const Divider(),
            SizedBox(
              height: 360,
              child: ListView.builder(
                reverse: false,
                itemCount: messages.length,
                itemBuilder: (c, i) {
                  final m = messages[i], isUser = m['role'] == 'user';
                  return Align(
                    alignment: isUser
                        ? Alignment.centerRight
                        : Alignment.centerLeft,
                    child: Container(
                      constraints: const BoxConstraints(maxWidth: 320),
                      margin: const EdgeInsets.symmetric(vertical: 6),
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: isUser
                            ? context.watch<ThemeState>().accent.withOpacity(
                                .13,
                              )
                            : Theme.of(context).scaffoldBackgroundColor,
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: MarkdownBody(
                        data: m['content'] ?? '',
                        selectable: true,
                      ),
                    ),
                  );
                },
              ),
            ),
            if (busy)
              const Padding(
                padding: EdgeInsets.all(8),
                child: LinearProgressIndicator(),
              ),
            if (error != null)
              Text(error!, style: const TextStyle(color: Colors.red)),
            Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Expanded(
                  child: TextField(
                    controller: input,
                    minLines: 1,
                    maxLines: 4,
                    decoration: const InputDecoration(
                      hintText: 'Ask a study question...',
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                IconButton.filled(
                  onPressed: busy ? _noop : _send,
                  icon: const Icon(Icons.send_rounded),
                ),
              ],
            ),
            const SizedBox(height: 4),
            Text(
              'Conversations are saved on this device. Gemini requests run securely through your StudyTwin backend.',
              style: TextStyle(
                fontSize: 11,
                color: Theme.of(context).hintColor,
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _noop() {}
}
