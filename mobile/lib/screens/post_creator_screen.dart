import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../controllers/post_controller.dart';
import 'results_screen.dart';

class PostCreatorScreen extends StatefulWidget {
  const PostCreatorScreen({super.key});

  @override
  State<PostCreatorScreen> createState() => _PostCreatorScreenState();
}

class _PostCreatorScreenState extends State<PostCreatorScreen> {
  final _topicController = TextEditingController();
  String _tone = kAvailableTones.first;
  final Set<String> _selectedPlatforms = {};

  @override
  void dispose() {
    _topicController.dispose();
    super.dispose();
  }

  Future<void> _submit(PostController controller) async {
    final success = await controller.createAndOptimize(
      topic: _topicController.text,
      tone: _tone,
      platforms: _selectedPlatforms.toList(),
    );

    if (success && mounted) {
      Navigator.of(context).push(MaterialPageRoute(builder: (_) => const ResultsScreen()));
    }
  }

  @override
  Widget build(BuildContext context) {
    final controller = context.watch<PostController>();
    final isBusy = controller.status == PostCreationStatus.creating || controller.status == PostCreationStatus.optimizing;

    return Scaffold(
      appBar: AppBar(title: const Text('New post')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            TextField(
              key: const Key('topicField'),
              controller: _topicController,
              maxLines: 4,
              decoration: const InputDecoration(
                labelText: 'What do you want to post about?',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 20),
            Text('Tone', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              children: kAvailableTones.map((tone) {
                return ChoiceChip(
                  label: Text(tone),
                  selected: _tone == tone,
                  onSelected: (_) => setState(() => _tone = tone),
                );
              }).toList(),
            ),
            const SizedBox(height: 20),
            Text('Platforms', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 8),
            ...kAvailablePlatforms.map((platform) {
              return CheckboxListTile(
                key: Key('platform_$platform'),
                title: Text(platform),
                value: _selectedPlatforms.contains(platform),
                onChanged: (checked) => setState(() {
                  if (checked == true) {
                    _selectedPlatforms.add(platform);
                  } else {
                    _selectedPlatforms.remove(platform);
                  }
                }),
              );
            }),
            if (controller.errorMessage != null) ...[
              const SizedBox(height: 8),
              Text(controller.errorMessage!, style: TextStyle(color: Theme.of(context).colorScheme.error)),
            ],
            const SizedBox(height: 24),
            FilledButton(
              key: const Key('generateButton'),
              onPressed: isBusy ? null : () => _submit(controller),
              child: isBusy ? const Text('Generating...') : const Text('Generate with AI'),
            ),
          ],
        ),
      ),
    );
  }
}
