require "xcodeproj"

project = Xcodeproj::Project.open(File.expand_path("../ios/App/App.xcodeproj", __dir__))
app = project.targets.find { |target| target.name == "App" }
tour = project.new_target(:ui_test_bundle, "Tour", :ios, "16.0")
tour.add_file_references([project.main_group.new_file(File.expand_path("Tour.swift", __dir__))])
tour.add_dependency(app)
tour.build_configurations.each do |config|
  config.build_settings.merge!(
    "TEST_TARGET_NAME" => "App",
    "PRODUCT_NAME" => "$(TARGET_NAME)",
    "PRODUCT_BUNDLE_IDENTIFIER" => "io.dayweave.app.tour",
    "GENERATE_INFOPLIST_FILE" => "YES",
    "SWIFT_VERSION" => "5.0"
  )
end
project.save

scheme = Xcodeproj::XCScheme.new
scheme.add_build_target(app)
scheme.add_test_target(tour)
scheme.set_launch_target(app)
scheme.save_as(project.path, "Tour")
